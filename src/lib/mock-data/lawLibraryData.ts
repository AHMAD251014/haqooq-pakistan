import type { LawCategoryId, LawDocument, SupportedLocale } from '../../types/legal';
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
      en: 'Cybercrime',
      ur: 'سائبر کرائم',
      sd: 'سائبر ڪرائم',
      ps: 'سایبر جرمونه',
      pa: 'سائبر کرائم',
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
      en: 'Property Law',
      ur: 'جائیداد و کرایہ قانون',
      sd: 'ملڪيت جو قانون',
      ps: 'د ملکیت قانون',
      pa: 'جائیداد دا قانون',
    },
  },
  {
    id: 'human_rights',
    label: {
      en: 'Human Rights',
      ur: 'انسانی حقوق',
      sd: 'انساني حق',
      ps: 'بشري حقونه',
      pa: 'انسانی حق',
    },
  },
  {
    id: 'government_regulations',
    label: {
      en: 'Government Regulations',
      ur: 'سرکاری ضوابط',
      sd: 'سرڪاري قاعدا',
      ps: 'دولتي مقررات',
      pa: 'سرکاری ضابطے',
    },
  },
];

export const LAW_DOCUMENTS: LawDocument[] = PAKISTAN_LAW_CATALOG.map((item) => ({
  id: item.id,
  title: item.title,
  shortTitle: item.shortTitle,
  category: item.category,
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
  lastVerifiedDate: '2026-11-30',
  verificationStatus: 'verified_reference',
  lawyerExplanation: item.lawyerExplanation,
}));
