import os
import sys
import unittest

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.ai.language_detection import normalize_for_retrieval
from app.ai.prompt_templates import build_system_instruction, build_rag_user_prompt
from app.legal.classification_service import classify_legal_query
from app.legal.legal_validation import validate_generated_answer, validate_retrieval_alignment
from app.rag.reranking import rerank_legal_chunks
from app.legal.source_registry import APPROVED_OFFICIAL_DOMAINS, is_allowlisted_official_domain
from app.legal.taxonomy import DOCUMENT_TYPES, LEGAL_DOMAINS


class LegalIntelligenceUnitTests(unittest.TestCase):
    def test_taxonomy_37_domains_and_20_document_types(self):
        self.assertEqual(len(LEGAL_DOMAINS), 37)
        self.assertEqual(len(DOCUMENT_TYPES), 20)
        self.assertGreater(
            DOCUMENT_TYPES["ordinance"]["authority_rank"],
            DOCUMENT_TYPES["consumer_service_manual"]["authority_rank"],
        )

    def test_allowlist_includes_utilities_and_regulators(self):
        self.assertTrue(is_allowlisted_official_domain("https://www.ogra.org.pk/"))
        self.assertTrue(is_allowlisted_official_domain("https://www.ssgc.com.pk/web/?page_id=111824"))
        self.assertTrue(is_allowlisted_official_domain("https://www.sngpl.com.pk/"))
        self.assertTrue(is_allowlisted_official_domain("https://nepra.org.pk/"))
        self.assertIn("ogra.org.pk", APPROVED_OFFICIAL_DOMAINS)

    def test_gas_meter_classification_and_family_law_exclusion(self):
        for q in (
            "Who owns the gas meter installed at my house?",
            "Gas meter kis ka hota hai?",
            "SSGC ka meter meri property hai ya company ki?",
            "گھر پر لگا ہوا گیس میٹر کس کی ملکیت ہوتا ہے؟",
        ):
            cls = classify_legal_query(q)
            self.assertEqual(cls.primary_domain, "energy_utilities")
            self.assertEqual(cls.subdomain, "natural_gas")
            self.assertIn("family_law", cls.excluded_domains)
            self.assertIsNone(cls.classification_confidence)

    def test_gas_meter_cross_domain_succession_and_tenancy(self):
        tenancy = classify_legal_query("My landlord is blocking access to the SSGC gas meter in Karachi.", explicit_jurisdiction="sindh")
        self.assertEqual(tenancy.primary_domain, "energy_utilities")
        self.assertEqual(tenancy.topic, "gas_meter_tenancy_and_access_dispute")
        self.assertIn("property_land", tenancy.secondary_domains)
        self.assertTrue(tenancy.cross_domain)
        self.assertIn("family_law", tenancy.excluded_domains)

        succession = classify_legal_query("My father died and the gas meter is still in his name; how do heirs transfer it?")
        self.assertEqual(succession.primary_domain, "energy_utilities")
        self.assertEqual(succession.topic, "gas_connection_succession_and_transfer")
        self.assertIn("religious_personal_inheritance", succession.secondary_domains)
        self.assertNotIn("family_law", succession.excluded_domains)

    def test_retrieval_alignment_rejects_family_law_leak(self):
        cls = classify_legal_query("Who owns the gas meter installed at my house?").to_dict()
        bad_chunks = [
            {
                "source_id": "src-mflo-1961",
                "legal_title": "Muslim Family Laws Ordinance 1961",
                "primary_domain": "family_law",
                "secondary_domains": [],
                "jurisdiction": "federal",
                "verification_status": "verified",
            }
        ]
        res = validate_retrieval_alignment(classification=cls, retrieved_chunks=bad_chunks, requested_jurisdiction="federal")
        self.assertFalse(res.passed)
        self.assertTrue(res.excluded_domain_detected)
        self.assertEqual(res.action, "retry_strict_domain")

    def test_answer_validation_prevents_ssgc_overgeneralization_and_family_leak(self):
        cls = classify_legal_query("Who owns the gas meter installed at my house?").to_dict()
        ok, err = validate_generated_answer(
            classification=cls,
            answer_text_summary="Under Nikahnama and Haq Mehr rules of MFLO 1961...",
            cited_sources=[{"source_id": "src-ogra-ordinance-2002"}],
            retrieved_chunks=[{"source_id": "src-ogra-ordinance-2002"}],
        )
        self.assertFalse(ok)
        self.assertIn("Family Law", err or "")

        ok2, err2 = validate_generated_answer(
            classification=cls,
            answer_text_summary="SNGPL customers automatically follow this rule.",
            cited_sources=[{"source_id": "src-ssgc-faq-consumer"}],
            retrieved_chunks=[{"source_id": "src-ssgc-faq-consumer"}],
        )
        self.assertFalse(ok2)
        self.assertIn("SSGC", err2 or "")

    def test_reranker_prioritizes_ssgc_for_sindh_and_sngpl_for_punjab(self):
        cls = classify_legal_query("SSGC ka meter meri property hai ya company ki?", explicit_jurisdiction="sindh").to_dict()
        chunks = [
            {"source_id": "src-sngpl-consumer-metering", "primary_domain": "energy_utilities", "secondary_domains": [], "document_type": "consumer_service_manual", "jurisdiction": "punjab", "score": 30.0},
            {"source_id": "src-ssgc-faq-consumer", "primary_domain": "energy_utilities", "secondary_domains": [], "document_type": "consumer_service_manual", "jurisdiction": "sindh", "score": 30.0},
            {"source_id": "src-ogra-ordinance-2002", "primary_domain": "energy_utilities", "secondary_domains": [], "document_type": "ordinance", "jurisdiction": "federal", "score": 30.0},
        ]
        ranked = rerank_legal_chunks(chunks, "sindh", classification=cls, query_text="SSGC ka meter meri property hai ya company ki?")
        self.assertEqual(ranked[0]["source_id"], "src-ssgc-faq-consumer")

    def test_multilingual_normalization_and_prompts(self):
        lang, expanded = normalize_for_retrieval("Gas meter kis ka hota hai?")
        self.assertEqual(lang, "roman_ur")
        self.assertIn("ogra", expanded)
        sys_inst = build_system_instruction("simple", "en", False)
        self.assertIn("NEVER drift into unrelated domains", sys_inst)
        user_prompt = build_rag_user_prompt("Who owns the gas meter?", "en", "en", "federal", None, [])
        self.assertIn("NO_VERIFIED_SOURCES_RETRIEVED", user_prompt)


if __name__ == "__main__":
    unittest.main()
