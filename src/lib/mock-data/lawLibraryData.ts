import type { LawCategoryId, LawDocument, SupportedLocale } from '../../types/legal';
import { mapCategoryToPrimaryDomain, normalizeDocumentType } from '../legal/taxonomy';
import { PAKISTAN_LAW_CATALOG } from './pakistanLawCatalog';

export const LAW_CATEGORIES: { id: LawCategoryId; label: Record<SupportedLocale, string> }[] = [
  {
    id: 'constitution',
    label: {
      en: 'Constitution',
      ur: 'آئینِ پاکستان',
      sd: 'آئين پاڪستان',
      ps: 'د پاکستان اساسي قانون',
      pa: 'آئینِ پاکستان',
    },
  },
  {
    id: 'energy_utilities',
    label: {
      en: 'Energy & Utilities (Gas, Power, Water)',
      ur: 'توانائی و یوٹیلیٹیز (گیس، بجلی، پانی)',
      sd: 'توانائي ۽ يوٽيلٽيز (گئس، بجلي، پاڻي)',
      ps: 'انرژي او عامه خدمات (ګاز، برېښنا، اوبه)',
      pa: 'توانائی تے یوٹیلیٹیز (گیس، بجلی، پانی)',
    },
  },
  {
    id: 'criminal',
    label: {
      en: 'Criminal Law',
      ur: 'فوجداری قانون',
      sd: 'فوجداري قانون',
      ps: 'جزايي قانون',
      pa: 'فوجداری قانون',
    },
  },
  {
    id: 'civil',
    label: {
      en: 'Civil Law',
      ur: 'دیوانی قانون',
      sd: 'ديواني قانون',
      ps: 'مدني قانون',
      pa: 'دیوانی قانون',
    },
  },
  {
    id: 'cybercrime',
    label: {
      en: 'Cybercrime & Telecom',
      ur: 'سائبر کرائم اور ٹیلی کام',
      sd: 'سائبر ڪرائم ۽ ٽيليڪام',
      ps: 'سایبر جرمونه او مخابرات',
      pa: 'سائبر کرائم تے ٹیلی کام',
    },
  },
  {
    id: 'banking_finance',
    label: {
      en: 'Banking & Finance',
      ur: 'بینکنگ اور مالیات',
      sd: 'بئنڪنگ ۽ ماليات',
      ps: 'بانکداري او مالي چارې',
      pa: 'بینکنگ تے مالیات',
    },
  },
  {
    id: 'labour',
    label: {
      en: 'Labour Law',
      ur: 'لیبر قانون',
      sd: 'مزدور قانون',
      ps: 'د کار قانون',
      pa: 'لیبر قانون',
    },
  },
  {
    id: 'consumer',
    label: {
      en: 'Consumer Law',
      ur: 'صارف قانون',
      sd: 'صارف قانون',
      ps: 'د مصرف کوونکي قانون',
      pa: 'صارف قانون',
    },
  },
  {
    id: 'family',
    label: {
      en: 'Family Law',
      ur: 'عائلی قانون',
      sd: 'خانداني قانون',
      ps: 'د کورنۍ قانون',
      pa: 'عائلی قانون',
    },
  },
  {
    id: 'property',
    label: {
      en: 'Property & Tenancy Law',
      ur: 'جائیداد و کرایہ قانون',
      sd: 'ملڪيت جو قانون',
      ps: 'د ملکیت قانون',
      pa: 'جائیداد دا قانون',
    },
  },
  {
    id: 'human_rights',
    label: {
      en: 'Human & Child Rights',
      ur: 'انسانی و اطفال حقوق',
      sd: 'انساني ۽ ٻارن جا حق',
      ps: 'بشري او د ماشومانو حقونه',
      pa: 'انسانی تے بچیاں دے حق',
    },
  },
  {
    id: 'taxation_revenue',
    label: {
      en: 'Taxation & Revenue',
      ur: 'ٹیکس اور ریونیو',
      sd: 'ٽيڪس ۽ روينيو',
      ps: 'مالیه او عواید',
      pa: 'ٹیکس تے ریونیو',
    },
  },
  {
    id: 'healthcare_medical',
    label: {
      en: 'Healthcare & Medicines',
      ur: 'صحت اور ادویات',
      sd: 'صحت ۽ دوائون',
      ps: 'روغتیا او درمل',
      pa: 'صحت تے دوائیاں',
    },
  },
  {
    id: 'education',
    label: {
      en: 'Education & Universities',
      ur: 'تعلیم اور جامعات',
      sd: 'تعليم ۽ يونيورسٽيون',
      ps: 'زده کړې او پوهنتونونه',
      pa: 'تعلیم تے یونیورسٹیاں',
    },
  },
  {
    id: 'corporate_company',
    label: {
      en: 'Corporate & Competition',
      ur: 'کارپوریٹ اور کمپنی قانون',
      sd: 'ڪارپوريٽ ۽ ڪمپني قانون',
      ps: 'شرکتونو او سوداګرۍ قانون',
      pa: 'کارپوریٹ تے کمپنی قانون',
    },
  },
  {
    id: 'immigration_identity',
    label: {
      en: 'Identity, NADRA & Passports',
      ur: 'شناخت، نادرا اور پاسپورٹ',
      sd: 'سڃاڻپ، نادرا ۽ پاسپورٽ',
      ps: 'هویت، نادرا او پاسپورټ',
      pa: 'شناخت، نادرا تے پاسپورٹ',
    },
  },
  {
    id: 'environmental',
    label: {
      en: 'Environmental Law',
      ur: 'ماحولیاتی قانون',
      sd: 'ماحولياتي قانون',
      ps: 'چاپېریالي قانون',
      pa: 'ماحولیاتی قانون',
    },
  },
  {
    id: 'transport_traffic',
    label: {
      en: 'Transport & Traffic',
      ur: 'ٹرانسپورٹ اور ٹریفک',
      sd: 'ٽرانسپورٽ ۽ ٽريفڪ',
      ps: 'ترانسپورت او ترافیک',
      pa: 'ٹرانسپورٹ تے ٹریفک',
    },
  },
  {
    id: 'intellectual_property',
    label: {
      en: 'Intellectual Property',
      ur: 'دانشورانہ ملکیت (IP)',
      sd: 'دانشورانه ملڪيت',
      ps: 'فکري ملکیت',
      pa: 'فکری ملکیت',
    },
  },
  {
    id: 'insurance',
    label: {
      en: 'Insurance Law',
      ur: 'انشورنس قانون',
      sd: 'انشورنس قانون',
      ps: 'د بیمې قانون',
      pa: 'انشورنس قانون',
    },
  },
  {
    id: 'agricultural_food',
    label: {
      en: 'Agriculture & Food Safety',
      ur: 'زراعت اور تحفظِ خوراک',
      sd: 'زراعت ۽ خوراڪ جي حفاظت',
      ps: 'کرنه او د خوړو خوندیتوب',
      pa: 'زراعت تے خوراک دا تحفظ',
    },
  },
  {
    id: 'religious_inheritance',
    label: {
      en: 'Inheritance & Personal Succession',
      ur: 'وراثت اور جانشینی',
      sd: 'وراثت ۽ جانشيني',
      ps: 'میراث او ځایناستوب',
      pa: 'وراثت تے جانشینی',
    },
  },
  {
    id: 'administrative_service',
    label: {
      en: 'Civil Service & Administrative',
      ur: 'سول سروس اور انتظامی قانون',
      sd: 'سول سروس ۽ انتظامي قانون',
      ps: 'ملکي خدمت او اداري قانون',
      pa: 'سول سروس تے انتظامی قانون',
    },
  },
  {
    id: 'government_regulations',
    label: {
      en: 'Government Regulations & RTI',
      ur: 'سرکاری ضوابط اور حقِ معلومات',
      sd: 'سرڪاري قاعدا ۽ معلومات جو حق',
      ps: 'دولتي مقررات او معلوماتو ته لاسرسی',
      pa: 'سرکاری ضابطے تے حقِ معلومات',
    },
  },
];

export const LAW_DOCUMENTS: LawDocument[] = PAKISTAN_LAW_CATALOG.map((item) => ({
  id: item.id,
  title: item.title,
  shortTitle: item.shortTitle,
  category: item.category,
  primaryDomain: item.primaryDomain || mapCategoryToPrimaryDomain(item.category),
  subdomain: item.subdomain,
  topic: item.topic,
  secondaryDomains: item.secondaryDomains,
  documentType: normalizeDocumentType(item.documentType || item.sourceType),
  jurisdiction: item.jurisdiction,
  year: item.year,
  provisionReference: item.provisionReference,
  originalTextNotice: item.originalText,
  simpleExplanation: item.simpleExplanation,
  advancedAnalysis: item.advancedAnalysis,
  practicalRelevance: item.practicalRelevance,
  relatedProvisions: item.relatedProvisions,
  sourceName: item.officialOrganization,
  officialUrlPlaceholder: item.officialUrl,
  lastVerifiedDate: '2026-12-01',
  verificationStatus: 'verified_reference',
  lawyerExplanation: item.lawyerExplanation,
}));
