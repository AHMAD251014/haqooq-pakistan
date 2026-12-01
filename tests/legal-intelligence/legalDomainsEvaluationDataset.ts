import type { InputLanguage, JurisdictionId, LegalDomainId } from '../../src/types/legal';

export interface DomainEvaluationQuery {
  id: string;
  query: string;
  expectedDomain: LegalDomainId;
  jurisdiction: JurisdictionId;
  languageTag: InputLanguage;
  negativeNotDomain?: LegalDomainId;
}

const RAW_CASES: Array<[LegalDomainId, JurisdictionId, InputLanguage, string]> = [
  // A. constitutional_public (10)
  ['constitutional_public', 'federal', 'en', 'Can police search my mobile phone at a naka without a warrant under Article 14?'],
  ['constitutional_public', 'federal', 'en', 'How long can police detain someone before magistrate presentation under Article 10?'],
  ['constitutional_public', 'federal', 'en', 'What is a Writ Petition under Article 199 of the Constitution of Pakistan?'],
  ['constitutional_public', 'federal', 'en', 'How do I file a Right to Information RTI request under Article 19A?'],
  ['constitutional_public', 'punjab', 'en', 'Right to fair trial and equality guarantees under Article 10A and Article 25 of Constitution.'],
  ['constitutional_public', 'federal', 'ur', 'آئین پاکستان کے آرٹیکل 14 کے تحت پولیس کو موبائل فون کی تلاشی کا کیا اختیار ہے؟'],
  ['constitutional_public', 'federal', 'roman_ur', 'Kya checkpost par police mera mobile phone check kar sakti hai Article 14 ke tehat?'],
  ['constitutional_public', 'sindh', 'sd', 'آئين تحت موبائيل فون تلاشي بابت حق ڇا آهن؟ Article 14'],
  ['constitutional_public', 'kp', 'ps', 'پولیس د موبایل تلاشي اخیستلی شي که نه Article 14?'],
  ['constitutional_public', 'punjab', 'pa', 'تہاڈے بنیادی حقوق Article 10 دے تحت گرفتاری توں بعد وکیل نال ملن دا حق کیہ اے؟'],

  // B. criminal_law (10)
  ['criminal_law', 'punjab', 'en', 'Police thana refused to register an FIR; how to file a 22-A CrPC petition?'],
  ['criminal_law', 'sindh', 'en', 'Someone gave me a bounced cheque that dishonoured; how does Section 489-F PPC apply?'],
  ['criminal_law', 'federal', 'en', 'My relative was illegally detained without FIR; how to file Habeas Corpus under Section 491 CrPC?'],
  ['criminal_law', 'kp', 'en', 'Is WhatsApp chat and CCTV recording admissible under Article 164 Qanun-e-Shahadat?'],
  ['criminal_law', 'punjab', 'en', 'Criminal breach of trust Section 406 PPC and cheating Section 420 PPC remedy.'],
  ['criminal_law', 'punjab', 'ur', 'اگر تھانہ ایف آئی آر درج نہ کرے تو 22-A کی درخواست کیسے دائر کریں؟'],
  ['criminal_law', 'sindh', 'roman_ur', 'Mera cheque bounce ho gaya hai, 489-F PPC mein FIR kaise karun?'],
  ['criminal_law', 'punjab', 'en', 'What safeguards apply to house search under Section 103 CrPC with two witnesses?'],
  ['criminal_law', 'balochistan', 'en', 'Pre-arrest bail procedure and criminal intimidation Section 506 PPC threat handling.'],
  ['criminal_law', 'federal', 'mixed', 'Police نے بغیر warrant arrest کیا ہے 24 hours magistrate rule کیا ہے؟'],

  // C. civil_law (10)
  ['civil_law', 'punjab', 'en', 'How do I seek a temporary injunction or stay order in a civil suit under CPC?'],
  ['civil_law', 'sindh', 'en', 'What is the limitation period under Limitation Act for filing a recovery suit?'],
  ['civil_law', 'federal', 'en', 'Can I claim civil damages in a defamation suit before the civil court?'],
  ['civil_law', 'kp', 'en', 'Procedure for filing a suit for recovery and injunction under Specific Relief Act.'],
  ['civil_law', 'ict', 'en', 'Ex-parte decree set aside application under CPC in a Pakistani civil suit.'],
  ['civil_law', 'punjab', 'ur', 'دیوانی دعویٰ میں عدالت سے اسٹے آرڈر لینے کا طریقہ کیا ہے؟'],
  ['civil_law', 'sindh', 'roman_ur', 'Civil suit mein stay order aur recovery suit ka kya qanoon hai?'],
  ['civil_law', 'balochistan', 'en', 'Claiming compensation damages in a civil suit for property obstruction.'],
  ['civil_law', 'punjab', 'en', 'Jurisdiction and execution of decree in CPC civil disputes.'],
  ['civil_law', 'federal', 'en', 'Injunction against illegal construction causing civil damages under Specific Relief Act.'],

  // D. family_law (10)
  ['family_law', 'punjab', 'en', 'What should a bride check in Nikahnama columns including haq mehr and talaq rights?'],
  ['family_law', 'sindh', 'en', 'How does a wife apply for Khula dissolution of marriage in Family Court?'],
  ['family_law', 'federal', 'en', 'What is the 90-day iddat and Union Council notice rule for Talaq under MFLO 1961?'],
  ['family_law', 'kp', 'en', 'Who gets child custody hizanat and how does Guardian Court decide welfare of minor?'],
  ['family_law', 'punjab', 'en', 'How can a wife and children claim monthly maintenance kharcha through Family Court?'],
  ['family_law', 'punjab', 'ur', 'نکاح نامہ میں حق مہر اور طلاق تفویض کے کیا حقوق ہیں؟'],
  ['family_law', 'sindh', 'roman_ur', 'Khula lene aur haq mehr wapas lene ka family court mein kya tarika hai?'],
  ['family_law', 'ict', 'en', 'Can a husband contract a second marriage without Arbitration Council permission under MFLO 1961?'],
  ['family_law', 'balochistan', 'en', 'Legal remedies against domestic violence and refusal of maintenance in family court.'],
  ['family_law', 'punjab', 'pa', 'نان نفقہ تے نکاح نامہ حق مہر لین لئی فیملی کورٹ کیہ حکم دیندی اے؟'],

  // E. property_land (10)
  ['property_land', 'punjab', 'en', 'My landlord is refusing to return my security deposit after tenancy ended in Lahore.'],
  ['property_land', 'sindh', 'en', 'How to challenge unlawful eviction before the Rent Controller under Sindh Rented Premises Ordinance 1979?'],
  ['property_land', 'kp', 'en', 'How do I verify land fard and mutation inteqal at the patwari / arazi centre?'],
  ['property_land', 'ict', 'en', 'Illegal qabza encroachment on my residential plot and housing society fraud.'],
  ['property_land', 'punjab', 'en', 'Rules for written lease agreement registration under Punjab Rented Premises Act 2009.'],
  ['property_land', 'punjab', 'ur', 'مکان مالک کرایہ دار کو بغیر نوٹس کے گھر سے بے دخل کر رہا ہے، کیا کروں؟'],
  ['property_land', 'sindh', 'roman_ur', 'Makan malik security deposit wapas nahi kar raha kirayedar kya kare?'],
  ['property_land', 'sindh', 'sd', 'مسواڙ ۽ مکان مالڪ جي تڪرار ۾ رينٽ ڪنٽرولر وٽ ڪيئن وڃون؟'],
  ['property_land', 'kp', 'ps', 'د کرایه دار او مکان مالک تر منځ د کور کرایه قانون څه وايي؟'],
  ['property_land', 'punjab', 'en', 'How to verify plot transfer and registry before purchasing property in Pakistan?'],

  // F. contract_commercial (10)
  ['contract_commercial', 'federal', 'en', 'What happens when one party commits breach of contract after receiving advance bayana?'],
  ['contract_commercial', 'punjab', 'en', 'Is a signed written agreement enforceable under the Contract Act 1872?'],
  ['contract_commercial', 'sindh', 'en', 'Vendor failed to perform service contract; how to claim specific performance or damages?'],
  ['contract_commercial', 'ict', 'en', 'Drafting a lawful partnership agreement and commercial termination clause.'],
  ['contract_commercial', 'federal', 'en', 'Forfeiture or refund rules when a property sale agreement is breached.'],
  ['contract_commercial', 'punjab', 'ur', 'تحریری معاہدہ کی خلاف ورزی پر قانون معاہدہ 1872 کے تحت کیا چارہ جوئی ہے؟'],
  ['contract_commercial', 'sindh', 'roman_ur', 'Bayana aur sale agreement breach hone par kya kanooni rasta hai?'],
  ['contract_commercial', 'kp', 'en', 'Can an oral commercial agreement be enforced if witness evidence and receipts exist?'],
  ['contract_commercial', 'balochistan', 'en', 'Liquidated damages vs penalty clauses in Pakistani commercial agreements.'],
  ['contract_commercial', 'federal', 'en', 'Remedies for breach of vendor agreement under Contract Act 1872.'],

  // G. energy_utilities (10)
  ['energy_utilities', 'federal', 'en', 'Who owns the gas meter installed at my house?'],
  ['energy_utilities', 'sindh', 'roman_ur', 'SSGC ka meter meri property hai ya company ki?'],
  ['energy_utilities', 'punjab', 'en', 'Can SNGPL charge meter rent and disconnect gas meter without notice?'],
  ['energy_utilities', 'punjab', 'en', 'Electricity meter overbilling complaint against LESCO under NEPRA Act.'],
  ['energy_utilities', 'sindh', 'en', 'How do I report K-Electric defective electric meter testing and load shedding violations?'],
  ['energy_utilities', 'ict', 'en', 'Water meter billing dispute with municipal WASA / CDA water supply authority.'],
  ['energy_utilities', 'federal', 'ur', 'گیس میٹر خراب ہونے کی صورت میں اوگرا کو شکایت کیسے درج کرائیں؟'],
  ['energy_utilities', 'kp', 'en', 'PESCO transformer repair delay and electricity consumer service manual rights.'],
  ['energy_utilities', 'balochistan', 'en', 'QESCO electric meter replacement charges and NEPRA Ombudsman escalation.'],
  ['energy_utilities', 'punjab', 'pa', 'بجلی دا میٹر خراب اے تے واپڈا یا لیسکو زیادہ بل بھیج رہیا اے، کیہ کریے؟'],

  // H. consumer_protection (10)
  ['consumer_protection', 'punjab', 'en', 'Seller refused warranty refund for a defective product; how to serve a 15-day consumer court notice?'],
  ['consumer_protection', 'sindh', 'en', 'Shopkeeper sold a fake product with no receipt; how to complain in Sindh Consumer Court?'],
  ['consumer_protection', 'ict', 'en', 'Filing an overcharging complaint before Consumer Protection Council Islamabad.'],
  ['consumer_protection', 'kp', 'en', 'Defective appliance refund rights under KP Consumer Protection Act.'],
  ['consumer_protection', 'balochistan', 'en', 'How do Consumer Courts calculate compensation for defective service?'],
  ['consumer_protection', 'punjab', 'ur', 'ناقص چیز اور وارنٹی سے انکار پر صارف عدالت میں 15 دن کا نوٹس کیسے بھیجیں؟'],
  ['consumer_protection', 'punjab', 'roman_ur', 'Dukandar ne kharab cheez bechi aur refund nahi kar raha consumer court kaise jayen?'],
  ['consumer_protection', 'sindh', 'en', 'Misleading price tag and overcharging by retail store — consumer rights.'],
  ['consumer_protection', 'ict', 'en', 'Warranty refusal on electronics bought online in Pakistan consumer court process.'],
  ['consumer_protection', 'punjab', 'en', 'Limitation period to file a consumer court claim after serving written 15-day notice.'],

  // I. banking_financial (10)
  ['banking_financial', 'federal', 'en', 'Money was deducted via ATM but cash did not come out; what is SBP complaint procedure?'],
  ['banking_financial', 'sindh', 'en', 'Unauthorized deduction from my bank account; when can I escalate to Banking Mohtasib after 45 days?'],
  ['banking_financial', 'punjab', 'en', 'Failed Raast or IBFT bank transfer deducted my funds; how to file on SBP Sunwai portal?'],
  ['banking_financial', 'ict', 'en', 'Digital banking phishing OTP scam on JazzCash or Easypaisa account.'],
  ['banking_financial', 'kp', 'en', 'Bank credit card hidden charges and Banking Companies Ordinance consumer protection.'],
  ['banking_financial', 'federal', 'ur', 'بینک اکاؤنٹ سے غیر مجاز کٹوتی پر اسٹیٹ بینک سنوائی اور بینکنگ محتسب سے رجوع کیسے کریں؟'],
  ['banking_financial', 'sindh', 'roman_ur', 'ATM se paise kat gaye aur cash nahi nikla bank sunwai mein kaise complaint karein?'],
  ['banking_financial', 'sindh', 'sd', 'بئنڪ اڪائونٽ مان بنا اجازت پئسا ڪٽجڻ تي بينڪنگ محتسب کي ڪيئن شڪايت ڪجي؟'],
  ['banking_financial', 'punjab', 'en', 'Unauthorized mobile wallet deduction from SadaPay or NayaPay and SBP escalation.'],
  ['banking_financial', 'federal', 'en', 'Illegal harassment by unregulated digital loan app threatening contacts.'],

  // J. labour_employment (10)
  ['labour_employment', 'punjab', 'en', 'Employer withheld two months unpaid salary; how to approach Payment of Wages Authority?'],
  ['labour_employment', 'sindh', 'en', 'Fired abruptly without notice or gratuity; unfair termination remedies in Labour Court.'],
  ['labour_employment', 'kp', 'en', 'Minimum wage and overtime payment rights for factory workers in KP.'],
  ['labour_employment', 'federal', 'en', 'Employer is not depositing EOBI pension contributions; where to file a complaint?'],
  ['labour_employment', 'balochistan', 'en', 'Written employment contract requirements and working hours limits.'],
  ['labour_employment', 'punjab', 'ur', 'ملازمت سے غیر قانونی برطرفی اور رکی ہوئی تنخواہ کے لیے لیبر کورٹ کا کیا طریقہ ہے؟'],
  ['labour_employment', 'sindh', 'roman_ur', 'Mera employer salary nahi de raha aur overtime bhi rok liya hai kya karun?'],
  ['labour_employment', 'sindh', 'sd', 'منهنجو مالڪ پگهار نه پيو ڏئي، ليبر ڊپارٽمينٽ ۾ شڪايت ڪيئن ٿيندي؟'],
  ['labour_employment', 'kp', 'ps', 'د معاش او تنخواہ نه ورکولو پر ضد لیبر عدالت ته څنګه شکایت وکړو؟'],
  ['labour_employment', 'ict', 'en', 'Maternity leave and statutory benefits under Islamabad labour laws.'],

  // K. cybercrime_digital (10)
  ['cybercrime_digital', 'federal', 'en', 'Someone created a fake profile using my photos and is blackmailing me online under PECA 2016.'],
  ['cybercrime_digital', 'punjab', 'en', 'My WhatsApp was hacked and scammers are asking contacts for money; how to report to NCCIA 1991?'],
  ['cybercrime_digital', 'sindh', 'en', 'Online extortion and leaked photo blackmail under Sections 20, 21, and 24 of PECA.'],
  ['cybercrime_digital', 'ict', 'en', 'PTA blocked my mobile SIM under DIRBS without verification; how to appeal to PTA?'],
  ['cybercrime_digital', 'kp', 'en', 'PTCL / StormFiber broadband internet outage and billing complaint to PTA.'],
  ['cybercrime_digital', 'federal', 'ur', 'آن لائن بلیک میلنگ اور جعلی اکاؤنٹ کے خلاف پییکا 2016 اور این سی سی آئی اے میں شکایت کیسے کریں؟'],
  ['cybercrime_digital', 'punjab', 'roman_ur', 'Mera WhatsApp hack ho gaya hai aur koi blackmail kar raha hai NCCIA complaint kaise karein?'],
  ['cybercrime_digital', 'sindh', 'sd', 'آن لائين بليڪ ميلنگ ۽ جعلي اڪائونٽ خلاف پيڪا تحت رپورٽ ڪٿي ڪجي؟'],
  ['cybercrime_digital', 'federal', 'en', 'Unauthorized identity theft and SIM blocking misuse under PTA Telecom Act 1996.'],
  ['cybercrime_digital', 'punjab', 'pa', 'فیس بک تے جعلی اکاؤنٹ بنا کے ہراسانی کرن والے خلاف PECA شکایت کداں کرئیے؟'],

  // L. human_rights (10)
  ['human_rights', 'federal', 'en', 'How to file a complaint before NCHR under Torture and Custodial Death Act 2022?'],
  ['human_rights', 'sindh', 'en', 'Legal protection against bonded labour and human trafficking in brick kilns.'],
  ['human_rights', 'punjab', 'en', 'Enforced disappearance or custodial torture petition and NCHR inquiry powers.'],
  ['human_rights', 'balochistan', 'en', 'Minority rights protection and NCHR complaint portal procedures.'],
  ['human_rights', 'kp', 'en', 'Remedies against custodial ill-treatment and human trafficking under Pakistani law.'],
  ['human_rights', 'federal', 'ur', 'حراستی تشدد اور جبری مشقت کے خلاف قومی کمیشن برائے انسانی حقوق میں شکایت کیسے کریں؟'],
  ['human_rights', 'punjab', 'roman_ur', 'Custodial torture aur bonded labour ke khilaf NCHR complaint kaise hoti hai?'],
  ['human_rights', 'ict', 'en', 'Filing a human rights violation petition with NCHR for minority rights discrimination.'],
  ['human_rights', 'sindh', 'en', 'National Commission for Human Rights Act 2012 powers to summon officials.'],
  ['human_rights', 'federal', 'en', 'Reporting human trafficking and forced bonded labour in Pakistan.'],

  // M. womens_rights_protection (10)
  ['womens_rights_protection', 'federal', 'en', 'How to file a workplace harassment complaint with FOSPAH under the 2010 Act?'],
  ['womens_rights_protection', 'punjab', 'en', 'My office boss is sending inappropriate messages; protection under Workplace Harassment Act.'],
  ['womens_rights_protection', 'sindh', 'en', 'Role of Provincial Ombudsperson against Harassment of Women at Workplace in Sindh.'],
  ['womens_rights_protection', 'ict', 'en', 'Does the 2022 amendment cover domestic workers, freelancers, and students for workplace harassment?'],
  ['womens_rights_protection', 'kp', 'en', 'Inquiry committee duties within 30 days under Workplace Harassment Act 2010.'],
  ['womens_rights_protection', 'punjab', 'ur', 'دفتر میں کام کی جگہ ہراسانی پر فوسپا محتسب کو درخواست کیسے دیں؟'],
  ['womens_rights_protection', 'sindh', 'roman_ur', 'Office mein boss harass kar raha hai FOSPAH helpline 0800-00105 par kya hota hai?'],
  ['womens_rights_protection', 'kp', 'ps', 'د دفتر او کار په ځای کې د ځورونې پر ضد قانوني شکایت څنګه کیږي FOSPAH?'],
  ['womens_rights_protection', 'punjab', 'pa', 'دفتر وچ ہراسانی روکن لئی FOSPAH محتسب کول شکایت کداں درج کروائیے؟'],
  ['womens_rights_protection', 'federal', 'en', 'Retaliation protection after filing a formal workplace harassment complaint.'],

  // N. child_protection (10)
  ['child_protection', 'federal', 'en', 'How does the Zainab Alert Response and Recovery Act 2020 work when a child goes missing?'],
  ['child_protection', 'punjab', 'en', 'My child is missing for 2 hours; must police register FIR immediately via ZARRA 1099?'],
  ['child_protection', 'sindh', 'en', 'Legal protections under Juvenile Justice System Act 2018 against underage arrest and hand-cuffing.'],
  ['child_protection', 'kp', 'en', 'Reporting child labour and hazardous employment of children under 14.'],
  ['child_protection', 'balochistan', 'en', 'Child marriage restraint laws and reporting underage marriage in Pakistan.'],
  ['child_protection', 'punjab', 'ur', 'گمشدہ بچے کے لیے زینب الرٹ ایکٹ 2020 کے تحت فوری ایف آئی آر اور 1099 ہیلپ لائن کا کیا قانون ہے؟'],
  ['child_protection', 'sindh', 'roman_ur', 'Agar bacha gum ho jaye toh Zainab Alert ZARRA par report kaise hoti hai?'],
  ['child_protection', 'ict', 'en', 'Juvenile Justice Committee diversion process and separate detention rules for minors.'],
  ['child_protection', 'punjab', 'en', 'Child Protection Bureau rescue mechanism for child abuse or abandonment.'],
  ['child_protection', 'federal', 'en', 'Reporting child exploitation and missing child alerts via ZARRA helpline 1099.'],

  // O. healthcare_medical (10)
  ['healthcare_medical', 'federal', 'en', 'How to report counterfeit or expired medicine to DRAP under DRAP Act 2012?'],
  ['healthcare_medical', 'punjab', 'en', 'Filing a medical negligence or quackery complaint with Punjab Healthcare Commission PHC.'],
  ['healthcare_medical', 'sindh', 'en', 'Hospital overcharged and caused patient harm; complaint to Sindh Healthcare Commission SHCC.'],
  ['healthcare_medical', 'ict', 'en', 'How to check regulated medicine price caps and report pharmacy overpricing to DRAP?'],
  ['healthcare_medical', 'kp', 'en', 'Patient rights to medical records and emergency treatment at hospital clinic.'],
  ['healthcare_medical', 'punjab', 'ur', 'جعلی دوائی اور طبی غفلت کے خلاف ڈریپ یا ہیلتھ کیئر کمیشن میں شکایت کیسے کریں؟'],
  ['healthcare_medical', 'sindh', 'roman_ur', 'Hospital ne medical negligence ki hai SHCC ya PHC mein complaint kaise karein?'],
  ['healthcare_medical', 'punjab', 'en', 'Reporting unlicensed quack doctor operating a clinic to PHC.'],
  ['healthcare_medical', 'federal', 'en', 'DRAP toll-free helpline for reporting spurious or substandard drugs.'],
  ['healthcare_medical', 'balochistan', 'en', 'Medical negligence civil compensation vs Healthcare Commission licensing complaint.'],

  // P. education_law (10)
  ['education_law', 'federal', 'en', 'University delayed my degree attestation and equivalence at HEC; how to complain?'],
  ['education_law', 'punjab', 'en', 'Private school increased school fee arbitrarily mid-year without regulatory approval.'],
  ['education_law', 'sindh', 'en', 'BISE examination board withheld intermediate result card; student rights remedy.'],
  ['education_law', 'ict', 'en', 'University unfairly cancelled student registration; HEC and Wafaqi Mohtasib grievance procedure.'],
  ['education_law', 'kp', 'en', 'HEC rules for degree verification and foreign university equivalence.'],
  ['education_law', 'federal', 'ur', 'یونیورسٹی کی ڈگری کی تصدیق میں تاخیر پر ایچ ای سی میں شکایت کا طریقہ کیا ہے؟'],
  ['education_law', 'punjab', 'roman_ur', 'School fee barha di gayi hai aur university degree attestation nahi kar rahi kya karein?'],
  ['education_law', 'sindh', 'en', 'Fee refund dispute after withdrawing admission from private college under HEC policy.'],
  ['education_law', 'punjab', 'en', 'Student grievance against examination board rechecking denial.'],
  ['education_law', 'federal', 'en', 'HEC Ordinance 2002 powers over chartered universities and degree recognition.'],

  // Q. taxation_revenue (10)
  ['taxation_revenue', 'federal', 'en', 'FBR delayed my income tax refund on IRIS; how to complain to Federal Tax Ombudsman FTO?'],
  ['taxation_revenue', 'punjab', 'en', 'Filing an appeal against arbitrary FBR withholding tax assessment notice.'],
  ['taxation_revenue', 'sindh', 'en', 'Dispute over Sindh Revenue Board SRB provincial sales tax on services.'],
  ['taxation_revenue', 'kp', 'en', 'KPRA and PRA sales tax invoice compliance and taxpayer appeal timeline.'],
  ['taxation_revenue', 'federal', 'en', 'Customs seizure dispute and administrative remedy through FTO or Appellate Tribunal.'],
  ['taxation_revenue', 'federal', 'ur', 'ایف بی آر کی جانب سے انکم ٹیکس ریفنڈ میں تاخیر پر وفاقی ٹیکس محتسب سے رجوع کیسے کریں؟'],
  ['taxation_revenue', 'punjab', 'roman_ur', 'FBR ne ghalat income tax notice bheja hai tax refund aur appeal kaise karein?'],
  ['taxation_revenue', 'ict', 'en', 'How to register NTN on FBR IRIS and challenge double withholding tax on bank transactions?'],
  ['taxation_revenue', 'sindh', 'en', 'Federal Tax Ombudsman jurisdiction for FBR maladministration and frozen bank accounts.'],
  ['taxation_revenue', 'federal', 'en', 'Income Tax Ordinance 2001 section 127 first appeal timeline before Commissioner Appeals.'],

  // R. corporate_company (10)
  ['corporate_company', 'federal', 'en', 'How to register a private limited company incorporation with SECP under Companies Act 2017?'],
  ['corporate_company', 'punjab', 'en', 'Minority shareholder oppression and director dispute remedy before SECP / Company Bench.'],
  ['corporate_company', 'sindh', 'en', 'Filing a cartel or deceptive marketing complaint with Competition Commission of Pakistan.'],
  ['corporate_company', 'ict', 'en', 'SECP eServices compliance for annual returns and shareholder voting rights.'],
  ['corporate_company', 'federal', 'en', 'Corporate insolvency and winding up petition under the Companies Act 2017.'],
  ['corporate_company', 'federal', 'ur', 'کمپنیز ایکٹ 2017 کے تحت ایس ای سی پی میں کمپنی رجسٹریشن اور شیئر ہولڈر تنازع کا کیا قانون ہے؟'],
  ['corporate_company', 'punjab', 'roman_ur', 'SECP mein company registration aur director dispute solve karne ka kya tarika hai?'],
  ['corporate_company', 'sindh', 'en', 'Remedy when majority directors exclude a shareholder from company accounts under Companies Act 2017.'],
  ['corporate_company', 'federal', 'en', 'Competition Commission penalty rules against anti-competitive business cartels.'],
  ['corporate_company', 'ict', 'en', 'Foreign investment company registration and SECP statutory filings.'],

  // S. immigration_nationality_identity (10)
  ['immigration_nationality_identity', 'federal', 'en', 'NADRA blocked or suspended my CNIC without notice; what is the NADRA Ordinance 2000 remedy?'],
  ['immigration_nationality_identity', 'punjab', 'en', 'How to obtain a NADRA Family Registration Certificate FRC or child B-Form CRC?'],
  ['immigration_nationality_identity', 'sindh', 'en', 'Passport renewal delayed for months at DGIP; can I complain to Wafaqi Mohtasib?'],
  ['immigration_nationality_identity', 'ict', 'en', 'Applying for NICOP or POC Pakistan Origin Card under Citizenship Act 1951.'],
  ['immigration_nationality_identity', 'kp', 'en', 'Correcting father name or date of birth error on CNIC at NADRA grievance cell.'],
  ['immigration_nationality_identity', 'federal', 'ur', 'نادرا نے شناختی کارڈ بلاک کر دیا ہے تو بحالی اور وفاقی محتسب میں شکایت کا طریقہ کیا ہے؟'],
  ['immigration_nationality_identity', 'punjab', 'roman_ur', 'Mera CNIC shanakhti card block ho gaya hai aur passport delay hai kya karun?'],
  ['immigration_nationality_identity', 'sindh', 'en', 'Passport Act 1974 rules for placement on Exit Control List or passport refusal review.'],
  ['immigration_nationality_identity', 'balochistan', 'en', 'NADRA verification board hearing for suspended citizenship and CNIC.'],
  ['immigration_nationality_identity', 'federal', 'en', 'Visa overstay penalty and immigration rules under Foreigners Act in Pakistan.'],

  // T. environmental_law (10)
  ['environmental_law', 'punjab', 'en', 'Nearby factory is releasing toxic industrial waste and smoke emission; how to report to Punjab EPA?'],
  ['environmental_law', 'sindh', 'en', 'Extreme commercial noise pollution at night in Karachi residential area under PEPA 1997 / Sindh EPA.'],
  ['environmental_law', 'ict', 'en', 'How to report raw water contamination and air pollution to Pak-EPA Islamabad?'],
  ['environmental_law', 'kp', 'en', 'Environmental Protection Tribunal complaint against unapproved factory missing EIA.'],
  ['environmental_law', 'balochistan', 'en', 'Remedies under Pakistan Environmental Protection Act 1997 for hazardous chemical dumping.'],
  ['environmental_law', 'punjab', 'ur', 'فیکٹری کے دھوئیں اور فضائی آلودگی کے خلاف ماحولیاتی تحفظ ایجنسی EPA میں شکایت کیسے کریں؟'],
  ['environmental_law', 'sindh', 'roman_ur', 'Factory noise pollution aur industrial waste par EPA mein complaint kaise karein?'],
  ['environmental_law', 'punjab', 'en', 'Environmental Protection Order notice procedure against brick kiln air pollution.'],
  ['environmental_law', 'sindh', 'en', 'Sindh Environmental Protection Act 2014 penalties for sewage and industrial waste.'],
  ['environmental_law', 'federal', 'en', 'Citizen standing to challenge missing Environmental Impact Assessment EIA before EPA Tribunal.'],

  // U. transport_traffic (10)
  ['transport_traffic', 'punjab', 'en', 'How to contest an unfair e-challan from Traffic Police under Motor Vehicles Ordinance 1965?'],
  ['transport_traffic', 'sindh', 'en', 'Driving licence verification and vehicle registration transfer rules at Excise & Taxation.'],
  ['transport_traffic', 'ict', 'en', 'Traffic police impounded my motorcycle without receipt; what are the rules?'],
  ['transport_traffic', 'kp', 'en', 'Motorway M-1 traffic challan appeal and road accident insurance/police reporting.'],
  ['transport_traffic', 'balochistan', 'en', 'Procedure to obtain learner and permanent driving licence in Pakistan.'],
  ['transport_traffic', 'punjab', 'ur', 'ٹریفک پولیس کے غلط چالان اور گاڑی رجسٹریشن کے مسائل کا قانونی حل کیا ہے؟'],
  ['transport_traffic', 'sindh', 'roman_ur', 'Traffic police challan aur driving license ke bina gaari band karne ka kya qanoon hai?'],
  ['transport_traffic', 'punjab', 'en', 'Biometric vehicle registration smart card transfer buyer and seller duties.'],
  ['transport_traffic', 'ict', 'en', 'Penalties under National Highways Safety Ordinance for motorway violations.'],
  ['transport_traffic', 'sindh', 'en', 'Road accident hit-and-run FIR and traffic police investigation procedure.'],

  // V. intellectual_property (10)
  ['intellectual_property', 'federal', 'en', 'Someone copied my business name and logo; how to register trademark and stop brand infringement via IPO-Pakistan?'],
  ['intellectual_property', 'punjab', 'en', 'Protecting software code and book piracy under Copyright Ordinance 1962.'],
  ['intellectual_property', 'sindh', 'en', 'Filing an infringement suit before the Intellectual Property Tribunal Karachi under IPO Act 2012.'],
  ['intellectual_property', 'ict', 'en', 'Patent and industrial design registration timeline with IPO-Pakistan.'],
  ['intellectual_property', 'federal', 'en', 'Legal protection for trade secrets and confidential source code in Pakistan.'],
  ['intellectual_property', 'federal', 'ur', 'ٹریڈ مارک اور کاپی رائٹ کی خلاف ورزی پر آئی پی او پاکستان میں شکایت کیسے کریں؟'],
  ['intellectual_property', 'punjab', 'roman_ur', 'Kisi ne mera trademark logo copy kar liya hai copyright aur IPO-Pakistan case kaise karein?'],
  ['intellectual_property', 'sindh', 'en', 'Civil and criminal remedies for trademark counterfeiting under Trade Marks Ordinance 2001.'],
  ['intellectual_property', 'punjab', 'en', 'Copyright infringement takedown and IP Tribunal injunction for stolen digital content.'],
  ['intellectual_property', 'federal', 'en', 'Registering a trademark class with IPO-Pakistan before launching a consumer brand.'],

  // W. insurance_law (10)
  ['insurance_law', 'federal', 'en', 'My life insurance or health insurance policy claim was rejected unfairly; how to complain to Federal Insurance Ombudsman?'],
  ['insurance_law', 'sindh', 'en', 'Insurance company delayed vehicle accident settlement under Insurance Ordinance 2000.'],
  ['insurance_law', 'punjab', 'en', 'Filing a complaint against Takaful operator for wrongful claim rejection.'],
  ['insurance_law', 'ict', 'en', 'Role of SECP Insurance Division vs Federal Insurance Ombudsman in policy disputes.'],
  ['insurance_law', 'kp', 'en', 'Time limit for insurer to settle or explain claim rejection under Insurance Ordinance 2000.'],
  ['insurance_law', 'federal', 'ur', 'انشورنس کمپنی کی جانب سے کلیم مسترد کرنے پر وفاقی انشورنس محتسب سے رجوع کیسے کریں؟'],
  ['insurance_law', 'punjab', 'roman_ur', 'Meri life insurance aur policy claim reject ho gaya hai Federal Insurance Ombudsman mein kaise jayen?'],
  ['insurance_law', 'sindh', 'en', 'Claiming health insurance reimbursement denied on technical grounds.'],
  ['insurance_law', 'federal', 'en', 'Insurance Ombudsman free complaint filing for policyholders in Pakistan.'],
  ['insurance_law', 'punjab', 'en', 'Mis-selling of life insurance policy by bank agent and SECP remedy.'],

  // X. agricultural_food (10)
  ['agricultural_food', 'punjab', 'en', 'Restaurant served adulterated and expired food; how to report to Punjab Food Authority?'],
  ['agricultural_food', 'sindh', 'en', 'How to report fake milk or food adulteration to Sindh Food Authority?'],
  ['agricultural_food', 'punjab', 'en', 'Fake pesticide damaged crops; statutory complaint under Agricultural Pesticides Ordinance.'],
  ['agricultural_food', 'kp', 'en', 'KP Food Safety and Halal Food Authority consumer complaint process.'],
  ['agricultural_food', 'balochistan', 'en', 'Agricultural land tenancy and crop share dispute between landlord and tenant.'],
  ['agricultural_food', 'punjab', 'ur', 'ملاوٹ شدہ یا زائد المیعاد خوراک کی شکایت پنجاب فوڈ اتھارٹی کو کیسے کریں؟'],
  ['agricultural_food', 'punjab', 'roman_ur', 'Hotel ne expired food aur milawat wala doodh diya Punjab Food Authority complaint kaise karein?'],
  ['agricultural_food', 'sindh', 'en', 'Livestock and dairy safety licensing inspections under provincial food authority acts.'],
  ['agricultural_food', 'ict', 'en', 'Islamabad Food Authority complaint procedure for unhygienic food premises.'],
  ['agricultural_food', 'punjab', 'en', 'Agricultural tenancy share rights under Punjab Tenancy Act.'],

  // Y. religious_personal_inheritance (10)
  ['religious_personal_inheritance', 'punjab', 'en', 'My father died and brothers are refusing to give sister her Islamic inheritance wirasat share; how does Section 498-A PPC help?'],
  ['religious_personal_inheritance', 'sindh', 'en', 'How to obtain a NADRA Succession Certificate for a deceased person bank account?'],
  ['religious_personal_inheritance', 'kp', 'en', 'What are legal heirs shares in property under Muslim Personal Law and faraid?'],
  ['religious_personal_inheritance', 'ict', 'en', 'Succession Act and NADRA fast-track Letter of Administration for immovable property.'],
  ['religious_personal_inheritance', 'balochistan', 'en', 'Penalty under Section 498-A PPC for depriving women of inherited property.'],
  ['religious_personal_inheritance', 'punjab', 'ur', 'والد کے انتقال کے بعد بھائی وراثت میں بہن کا شرعی حصہ نہ دیں تو دفعہ 498-A اور نادرا جانشینی سرٹیفکیٹ کا کیا طریقہ ہے؟'],
  ['religious_personal_inheritance', 'sindh', 'roman_ur', 'Father died ke baad wirasat inteqal aur succession certificate kaise banta hai?'],
  ['religious_personal_inheritance', 'punjab', 'en', 'Legal heirs dispute over inheritance mutation inteqal wirasat in revenue records.'],
  ['religious_personal_inheritance', 'federal', 'en', 'Filing a civil suit for partition and inheritance share when legal heirs disagree.'],
  ['religious_personal_inheritance', 'kp', 'en', 'Succession Certificate for deceased pension and bank balance at NADRA facilitation desk.'],

  // Z. administrative_service_government (10)
  ['administrative_service_government', 'federal', 'en', 'Government department stopped my pension delay for 8 months; can Wafaqi Mohtasib help?'],
  ['administrative_service_government', 'punjab', 'en', 'How can a civil servant appeal a departmental inquiry penalty to Service Tribunal under Civil Servants Act 1973?'],
  ['administrative_service_government', 'federal', 'en', 'Government officer demanded a bribe rishwat for routine clearance; where to report?'],
  ['administrative_service_government', 'ict', 'en', 'Challenging irregular public procurement tender under PPRA Rules 2004.'],
  ['administrative_service_government', 'sindh', 'en', 'Maladministration complaint against provincial department before Provincial Ombudsman Sindh.'],
  ['administrative_service_government', 'federal', 'ur', 'سرکاری ملازم کی پینشن میں تاخیر اور سرکاری محکمے کی بدانتظامی پر وفاقی محتسب میں شکایت کیسے کریں؟'],
  ['administrative_service_government', 'punjab', 'roman_ur', 'Sarkari mulazim ka service tribunal appeal aur rishwat ke khilaf anti-corruption complaint kaise karein?'],
  ['administrative_service_government', 'kp', 'en', 'Provincial Ombudsman maladministration jurisdiction over provincial government departments.'],
  ['administrative_service_government', 'federal', 'en', 'Wafaqi Mohtasib 1055 helpline and timeframe for resolving federal agency maladministration.'],
  ['administrative_service_government', 'punjab', 'en', 'Seniority and promotion grievance procedure under Punjab Civil Servants Act.'],
];

export const LEGAL_DOMAINS_EVALUATION_DATASET: DomainEvaluationQuery[] = RAW_CASES.map(
  ([expectedDomain, jurisdiction, languageTag, query], idx) => ({
    id: `EVAL-${String(idx + 1).padStart(3, '0')}`,
    query,
    expectedDomain,
    jurisdiction,
    languageTag,
    negativeNotDomain:
      expectedDomain === 'family_law' || expectedDomain === 'religious_personal_inheritance'
        ? 'energy_utilities'
        : 'family_law',
  })
);
