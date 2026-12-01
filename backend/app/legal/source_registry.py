from urllib.parse import urlparse
from app.security.input_validation import is_safe_http_url

APPROVED_OFFICIAL_DOMAINS = {
    "pakistancode.gov.pk",
    "sindhlaws.gov.pk",
    "punjablaws.gov.pk",
    "kpcode.kp.gov.pk",
    "balochistan.gov.pk",
    "na.gov.pk",
    "senate.gov.pk",
    "molaw.gov.pk",
    "nccia.gov.pk",
    "portal.nccia.gov.pk",
    "citizenportal.gov.pk",
    "mohtasib.gov.pk",
    "ombudsmanpunjab.gov.pk",
    "ombudsperson.punjab.gov.pk",
    "ombudsmansindh.gov.pk",
    "ombudsmankp.gov.pk",
    "ombudsmanbalochistan.gov.pk",
    "mohr.gov.pk",
    "nchr.gov.pk",
    "fospah.gov.pk",
    "sbp.org.pk",
    "sunwai.sbp.org.pk",
    "bankingmohtasib.gov.pk",
    "nepra.org.pk",
    "ogra.org.pk",
    "pta.gov.pk",
    "complaint.pta.gov.pk",
    "nab.gov.pk",
    "drap.gov.pk",
    "dra.gov.pk",
    "hec.gov.pk",
    "fbr.gov.pk",
    "nadra.gov.pk",
    "dgip.gov.pk",
    "punjabpolice.gov.pk",
    "sindhpolice.gov.pk",
    "kppolice.gov.pk",
    "islamabadpolice.gov.pk",
    "phc.org.pk",
    "shcc.org.pk",
    "eobi.gov.pk",
    "zarra.gov.pk",
    "fia.gov.pk",
}


def is_allowlisted_official_domain(url: str | None) -> bool:
    if not url or not is_safe_http_url(url):
        return False
    host = (urlparse(url).hostname or "").lower()
    return any(host == d or host.endswith(f".{d}") for d in APPROVED_OFFICIAL_DOMAINS)
