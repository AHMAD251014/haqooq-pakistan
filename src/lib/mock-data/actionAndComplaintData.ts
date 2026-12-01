import type { ActionGuide, ComplaintGuide, ComplaintGuideInput } from '../../types/legal';
import { getJurisdictionById } from '../constants/jurisdictions';

export const ACTION_GUIDES: ActionGuide[] = [
  {
    id: 'act-crime',
    slug: 'report-a-crime',
    iconName: 'ShieldAlert',
    title: {
      en: 'Report a Crime',
      ur: 'جرم کی رپورٹ کریں',
      sd: 'ڏوهه جي رپورٽ ڪريو',
      ps: 'د جرم راپور ورکړئ',
      pa: 'جرم دی رپورٹ کرو',
    },
    summary: {
      en: 'Prepare details and register a criminal report (FIR under Sec. 154 CrPC) or Roznamcha entry lawfully.',
      ur: 'قانونی طور پر جرم کی رپورٹ، دفعہ 154 کے تحت ایف آئی آر یا روزنامچہ درج کروانے کے مراحل سمجھیں۔',
      sd: 'قانوني طور رپورٽ يا سيڪشن 154 تحت ايف آءِ آر درج ڪرائڻ جا مرحلا سمجهو.',
      ps: 'د جزايي قانون ۱۵۴ مادې له مخې د جرم راپور یا ایف آی آر ثبتولو پړاوونه وپېژنئ.',
      pa: 'قانونی طور تے دفعہ 154 ہیٹھ ایف آئی آر یا روزنامچہ درج کرواؤن دے مرحلے سمجھو۔',
    },
    understandSituation:
      'Determine whether an immediate life/safety threat is ongoing (call Police Emergency 15 first) or whether a crime has already occurred and requires formal reporting at the local police station.',
    possibleLegalIssue:
      'Cognizable criminal offence (Section 154 CrPC — mandatory FIR registration free of cost) vs. non-cognizable offence (Section 155 CrPC — Daily Diary / Roznamcha entry referred to Magistrate).',
    relevantAuthorityNote:
      'Local Police Station (SHO) where the incident occurred, District SP/DPO Complaint Cell, or Sessions Judge as Ex-Officio Justice of Peace (Section 22-A(6) CrPC) if FIR is refused.',
    complaintProcessSteps: [
      'Write down exact chronological facts (date, time, place, names/descriptions, witnesses) and make two signed copies.',
      'Submit the application to the local Station House Officer (SHO) under Section 154 CrPC and collect an official stamped receiving copy or computer e-tag.',
      'If the SHO refuses or delays an FIR for a cognizable offence, escalate in writing to the District DPO/SP Complaint Cell, then file a Section 22-A(6) CrPC petition before the Sessions Judge (Justice of Peace).',
    ],
    documentsToPrepare: [
      'Two signed copies of your written incident application (one to keep with station stamp).',
      'Hospital Medico-Legal Certificate (MLC) if injured, or IMEI/ownership invoices if theft or snatching occurred.',
      'Witness names/numbers, CCTV exports (preserved within 24–48 hours under Art. 164 QSO), and CNIC copy at submission.',
    ],
    officialChannelStatus:
      'Verified Pakistani Channels: Call Police Emergency 15 for immediate danger; submit FIR complaints at the local police station or provincial Police Complaint Cell (e.g., IG Punjab 1787). Cyber offences go separately to NCCIA (1799).',
    followUpSteps: [
      'Collect your signed FIR copy free of cost immediately upon registration (Police must provide a free copy under Sec. 154 CrPC).',
      'Track investigation progress via your FIR number and submit additional documentary evidence through written applications.',
    ],
    verificationStatus: 'verified_reference',
  },
  {
    id: 'act-cyber',
    slug: 'report-cyber-harassment',
    iconName: 'Laptop',
    title: {
      en: 'Report Cyber Harassment',
      ur: 'سائبر ہراسانی کی رپورٹ',
      sd: 'سائبر هراساني جي رپورٽ',
      ps: 'د سایبر ځورونې راپور',
      pa: 'سائبر ہراسانی دی رپورٹ',
    },
    summary: {
      en: 'Preserve digital URLs and uncropped screenshots first, then report under PECA 2016 to NCCIA (1799).',
      ur: 'پیکا 2016 کے تحت NCCIA (1799) کو شکایت سے قبل مکمل یو آر ایل اور اسکرین شاٹس محفوظ کریں۔',
      sd: 'پيڪا 2016 تحت NCCIA (1799) کي شڪايت کان اڳ اصل لنڪ ۽ اسڪرين شاٽ محفوظ ڪريو.',
      ps: 'د پیکا ۲۰۱۶ له مخې NCCIA (۱۷۹۹) ته له شکایت مخکې بشپړ سکرین شاټونه او لینکونه وساتئ.',
      pa: 'پیکا 2016 ہیٹھ NCCIA (1799) نوں شکایت توں پہلاں پورے سکرین شاٹ تے لنک سانبھو۔',
    },
    understandSituation:
      'Online blackmail, non-consensual sharing/morphing of private photos (Sec. 21 PECA), WhatsApp/account hacking (Sec. 3), fake impersonation profiles (Sec. 16), or cyberstalking (Sec. 24).',
    possibleLegalIssue:
      'Federal electronic offences under the Prevention of Electronic Crimes Act, 2016 (PECA) investigated nationwide by NCCIA.',
    relevantAuthorityNote:
      'National Cyber Crime Investigation Agency (NCCIA) — Helpline 1799 and https://complaint.nccia.gov.pk/ (ordinary local police stations do not investigate PECA offences).',
    complaintProcessSteps: [
      'Do NOT pay blackmailers and do NOT delete chats or block before saving uncropped full-screen screenshots showing phone numbers, dates, and exact profile URLs.',
      'Export the full chat log, save screen recordings of live threats, and preserve any IBFT/JazzCash/Easypaisa numbers demanded.',
      'Submit your complaint at https://complaint.nccia.gov.pk/ or call NCCIA Helpline 1799, requesting urgent PTA/platform content takedown where intimate imagery or impersonation is live.',
    ],
    documentsToPrepare: [
      'Uncropped screenshots showing profile URLs, account IDs, phone numbers, and timestamps.',
      'Exported chat files, voice notes, and bank/mobile wallet numbers used by the blackmailer.',
      'CNIC copy (provide only directly to NCCIA on complaint.nccia.gov.pk or in-person Cyber Crime Reporting Centre).',
    ],
    officialChannelStatus:
      'Verified Federal Authority: National Cyber Crime Investigation Agency (NCCIA) — Official Portal https://complaint.nccia.gov.pk/ · Helpline 1799 (transitioned from legacy FIA CCW 1991).',
    followUpSteps: [
      'Save your NCCIA complaint reference number and immediately enable Two-Factor Authentication (2FA) across WhatsApp, email, and social accounts.',
      'Keep original phones/devices intact for digital forensic authentication under Article 164 QSO.',
    ],
    verificationStatus: 'verified_reference',
  },
  {
    id: 'act-consumer',
    slug: 'file-consumer-complaint',
    iconName: 'ShoppingBag',
    title: {
      en: 'File a Consumer Complaint',
      ur: 'صارف شکایت درج کریں',
      sd: 'صارف شڪايت داخل ڪريو',
      ps: 'د مصرف کوونکي شکایت ثبت کړئ',
      pa: 'صارف شکایت درج کرو',
    },
    summary: {
      en: 'Send a mandatory 15-day written notice with invoices before filing at a District Consumer Court.',
      ur: 'ضلعی صارف عدالت جانے سے پہلے خریداری رسید کے ساتھ لازمی 15 دن کا تحریری نوٹس بھیجیں۔',
      sd: 'ضلعي صارف عدالت کان اڳ رسيد سميت لازمي 15 ڏينهن جو تحريري نوٽيس موڪليو.',
      ps: 'د مصرف کوونکو محکمې ته تر تلو مخکې ۱۵ ورځنی لیکلی خبرتیا واستوئ.',
      pa: 'ضلعی صارف عدالت جاؤن توں پہلاں رسید نال لازمی 15 دن دا لکھتی نوٹس بھیجو۔',
    },
    understandSituation:
      'Defective electronics/appliances, broken written warranties, undisclosed charges, misleading advertising, or failure to deliver paid services.',
    possibleLegalIssue:
      'Breach of Provincial Consumer Protection Acts (Punjab Act 2005, Sindh Act 2014, KP Act 1997, ICT Act 1995, Balochistan Act 2003).',
    relevantAuthorityNote:
      'District Consumer Protection Council (for administrative mediation/price control) and District Consumer Court (Punjab 2005 Sec. 28 requires a prior 15-day written notice and generally 30-day filing).',
    complaintProcessSteps: [
      'Gather your stamped original purchase invoice, warranty card, and clear photos/videos of the product defect.',
      'Serve a formal dated 15-day written notice on BOTH the shopkeeper/dealer and manufacturer via Pakistan Post Registered AD or tracked courier stating exact refund/repair demand.',
      'If unresolved after 15 days, file a written claim (within the 30-day statutory window in Punjab) before your District Consumer Court or Consumer Protection Council.',
    ],
    documentsToPrepare: [
      'Original invoice / bill / online order receipt and warranty card.',
      'Copy of the 15-day written notice AND courier/Registered AD dispatch receipt.',
      'Dated defect photos, repair job-sheets, or WhatsApp replies from seller.',
    ],
    officialChannelStatus:
      'Verified Provincial Remedy: District Consumer Courts operate in districts across Punjab (under 2005 Act), KP, Sindh, Balochistan, and ICT. Missing the 15-day pre-suit written notice causes technical dismissal in Consumer Court.',
    followUpSteps: [
      'Keep courier tracking/Registered AD acknowledgment card safely—the Consumer Court asks for proof of notice first.',
      'For essential food/medicine price overcharging, also notify District Price Control Magistrates / Provincial Food Authority.',
    ],
    verificationStatus: 'verified_reference',
  },
  {
    id: 'act-workplace',
    slug: 'report-workplace-violations',
    iconName: 'Briefcase',
    title: {
      en: 'Report Workplace Violations',
      ur: 'ملازمتی خلاف ورزی کی رپورٹ',
      sd: 'ملازمت جي خلاف ورزي جي رپورٽ',
      ps: 'د کاري سرغړونو راپور',
      pa: 'ملازمتی خلاف ورزی دی رپورٹ',
    },
    summary: {
      en: 'Claim unpaid wages under Payment of Wages Acts or report harassment directly to FOSPAH / Ombudsperson.',
      ur: 'پیمنٹ آف ویجز ایکٹ کے تحت رکی تنخواہ یا فوسپا/محتسب کے پاس ہراسانی کی شکایت درج کروائیں۔',
      sd: 'پيمينٽ آف ويجز ايڪٽ تحت رڪيل پگهار يا FOSPAH/صوبائي محتسب وٽ هراساني جي شڪايت ڪريو.',
      ps: 'د معاش د قانون له مخې پاتې معاش وغواړئ یا کاري ځورونه فوسپا/محتسب ته راپور کړئ.',
      pa: 'پیمنٹ آف ویجز ایکٹ ہیٹھ رکی تنخواہ یا فوسپا/صوبائی محتسب کول ہراسانی دی شکایت کرو۔',
    },
    understandSituation:
      'Withheld monthly salary, final dues withheld after resignation/termination, illegal wage deductions, or workplace harassment/retaliation.',
    possibleLegalIssue:
      'Provincial Payment of Wages Acts (Sec. 5 timely wages / 2-day termination rule; Sec. 15 recovery + compensation), Civil Contract Recovery (for senior managerial staff), or Workplace Harassment Act 2010/2022.',
    relevantAuthorityNote:
      'Provincial Labour Department / Authority under Payment of Wages Act (for workers); FOSPAH or Provincial Ombudsperson (e.g., Ombudsperson Punjab 0800-00105) for harassment (Section 8 allows bypassing company HR).',
    complaintProcessSteps: [
      'Compile employment proof (offer letter, past bank/Easypaisa salary transfers, attendance logs, work emails/WhatsApp rosters) outside company devices.',
      'For unpaid salary, send a polite written demand letter/email stating exact unpaid months; for harassment, file with internal 3-member Inquiry Committee OR directly with FOSPAH / Provincial Ombudsperson.',
      'If wages remain unpaid, file a Sec. 15 Payment of Wages application with the District Labour Officer / Authority (senior managers file Civil Recovery Suit).',
    ],
    documentsToPrepare: [
      'Appointment/offer letter, employee card, or work assignment messages.',
      'Bank statements, JazzCash/Easypaisa history, or previous salary slips.',
      'Written salary demand or harassment evidence screenshots preserved off work hardware.',
    ],
    officialChannelStatus:
      'Verified Statutory Forums: Federal harassment/trans-provincial entities report to FOSPAH (fospah.gov.pk); provincial workplaces report to Provincial Ombudsperson (Punjab Helpline 0800-00105) and Provincial Labour Directorates.',
    followUpSteps: [
      'Monitor provincial statutory filing limits (do not delay wage claims unnecessarily).',
      'Request protection against retaliatory dismissal if pursuing a Workplace Harassment complaint.',
    ],
    verificationStatus: 'verified_reference',
  },
  {
    id: 'act-tenancy',
    slug: 'resolve-tenancy-disputes',
    iconName: 'Home',
    title: {
      en: 'Resolve Tenancy Disputes',
      ur: 'کرایہ داری کے تنازعے کا حل',
      sd: 'مسواڙداري تڪرار جو حل',
      ps: 'د کرایې د شخړو حل',
      pa: 'کرایہ داری دے جھگڑے دا حل',
    },
    summary: {
      en: 'Stop unlawful lockouts or utility cutoffs and recover security deposits before the Rent Controller.',
      ur: 'ناجائز بے دخلی یا بجلی/گیس بندش رکوانے اور سیکیورٹی ڈپازٹ واپسی کے لیے رینٹ کنٹرولر سے رجوع کریں۔',
      sd: 'ناجائز بيدخلي يا بجلي بندش روڪڻ ۽ ڊپازٽ واپسي لاءِ رينٽ ڪنٽرولر وٽ وڃو.',
      ps: 'د غیر قانوني ایستلو یا برېښنا پرې کولو د درولو او ضمانت بېرته اخیستلو لپاره رینټ کنټرولر ته عریضه وکړئ.',
      pa: 'ناجائز بے دخلی یا بجلی گیس بند کرن روکن تے ڈپازٹ واپسی لئی رینٹ کنٹرولر کول جاؤ۔',
    },
    understandSituation:
      'Unlawful forcible eviction threats, landlord cutting off electricity/water/gas, refusal to accept rent to manufacture default, or withheld refundable security deposit.',
    possibleLegalIssue:
      'Provincial Rented Premises Statutes (Punjab Rented Premises Act 2009 Secs. 5–9 & 19; Sindh Rented Premises Ordinance 1979 Secs. 10–15; ICT 2001).',
    relevantAuthorityNote:
      'Local District Rent Controller / Rent Tribunal; Police 15 immediately if forcible dispossession or lock-breaking is attempted (plus Specific Relief Act Sec. 9 within 6 months if dispossessed).',
    complaintProcessSteps: [
      'Verify whether your written tenancy agreement is registered with the Rent Registrar (mandatory in Punjab under Sec. 5–9; Tribunal levies a 5% tenant / 10% landlord statutory fine for unregistered petitions).',
      'Keep paying rent strictly on time via cross-cheque/bank transfer. If landlord refuses rent, tender by Postal Money Order and deposit before the Rent Controller so default cannot be alleged.',
      'For utility cut-off or deposit withholding after move-out, file an application before the Rent Tribunal / Rent Controller with agreement and utility bill proofs.',
    ],
    documentsToPrepare: [
      'Signed tenancy agreement (and Rent Registrar acknowledgment in Punjab) plus deposit receipt.',
      'Bank transfers/cheque receipts for all monthly rent payments and paid utility bills.',
      'Move-out video walkthrough and a signed Key Handover & Final Clearance Receipt.',
    ],
    officialChannelStatus:
      'Verified Legal Forum: District Rent Controller / Rent Tribunal has exclusive statutory authority over residential/commercial lease evictions, amenity restoration, and deposit disputes in your province.',
    followUpSteps: [
      'Never hand over house keys without a written signed clearance receipt stating zero utility arrears.',
      'If physically locked out or forcibly dispossessed, consult a civil advocate immediately (6-month strict deadline under Sec. 9 Specific Relief Act).',
    ],
    verificationStatus: 'verified_reference',
  },
  {
    id: 'act-corruption',
    slug: 'report-corruption',
    iconName: 'Landmark',
    title: {
      en: 'Report Bribery or Public Office Misconduct',
      ur: 'رشوت یا سرکاری بدعنوانی کی رپورٹ',
      sd: 'رشوت يا سرڪاري بدعنواني جي رپورٽ',
      ps: 'د رشوت یا دولتي ناوړه چلند راپور',
      pa: 'رشوت یا سرکاری بدعنوانی دی رپورٹ',
    },
    summary: {
      en: 'Route office delays to Wafaqi/Provincial Ombudsman and active bribe demands to ACE or FIA.',
      ur: 'دفتری تاخیر پر وفاقی/صوبائی محتسب اور رشوت طلبی پر اینٹی کرپشن (ACE) یا ایف آئی اے سے رجوع کریں۔',
      sd: 'دفتري دير تي وفاقي/صوبائي محتسب ۽ رشوت خلاف اينٽي ڪرپشن (ACE) يا FIA وٽ شڪايت ڪريو.',
      ps: 'د اداري ځنډ لپاره وفاقي/ولایتي محتسب او د رشوت پر مهال ACE یا FIA ته شکایت وکړئ.',
      pa: 'سرکاری دیر تے وفاقی/صوبائی محتسب تے رشوت منگن تے اینٹی کرپشن (ACE) یا FIA کول شکایت کرو۔',
    },
    understandSituation:
      'Distinguish office delay/maladministration (no bribe asked, file stuck unfairly) from active bribery/extortion (Section 161 PPC & Section 5 PCA 1947).',
    possibleLegalIssue:
      'Maladministration (Wafaqi Mohtasib Order 1983 / Provincial Ombudsman Acts) or Criminal Bribery & Abuse of Office (Sec. 161 PPC / PCA 1947 / NAB Ordinance thresholds).',
    relevantAuthorityNote:
      'Federal office delays (NADRA, Passport, FBR, DISCOs) -> Wafaqi Mohtasib (1055 / www.mohtasib.gov.pk). Provincial office delays (Patwari, Police clerk, Hospital, Excise) -> Provincial Ombudsman. Bribe demands -> Provincial ACE or FIA Anti-Corruption.',
    complaintProcessSteps: [
      'Check jurisdiction first: Is the office Federal or Provincial? Sending a provincial Tehsil/Patwari delay to Wafaqi Mohtasib causes automatic jurisdictional rejection.',
      'For file delays or unfair public service decisions, submit a free online complaint with tracking number/fee challans to Wafaqi Mohtasib (1055) or your Provincial Ombudsman.',
      'For active bribe demands, contact your Provincial Anti-Corruption Establishment (ACE) district circle or FIA Anti-Corruption (for federal staff) BEFORE paying.',
    ],
    documentsToPrepare: [
      'Application token/tracking ID and official paid bank challan/fee receipts.',
      'Chronological log of visits, dates, office name, and official’s designation.',
      'Supporting RTI replies (under RTI Acts 2013–2017) or written refusal memos.',
    ],
    officialChannelStatus:
      'Verified Federal & Provincial Channels: Wafaqi Mohtasib Helpline 1055 (https://www.mohtasib.gov.pk/) resolves Federal agency maladministration free of charge without a lawyer.',
    followUpSteps: [
      'Note that Ombudsmen do not hear cases already pending in Civil/High Court; stick strictly to verifiable facts.',
      'Use provincial/federal Right to Information (RTI) requests (10–14 working day clock) to demand missing public records.',
    ],
    verificationStatus: 'verified_reference',
  },
  {
    id: 'act-human-rights',
    slug: 'seek-human-rights-assistance',
    iconName: 'Globe',
    title: {
      en: 'Seek Human Rights Assistance',
      ur: 'انسانی حقوق کی معاونت حاصل کریں',
      sd: 'انساني حقن لاءِ مدد حاصل ڪريو',
      ps: 'د بشري حقونو مرسته وغواړئ',
      pa: 'انسانی حقاں دی مدد حاصل کرو',
    },
    summary: {
      en: 'Escalate unlawful detention, custodial abuse, domestic violence, or discrimination via MoHR (1099), NCHR & High Courts.',
      ur: 'غیر قانونی حراست، تشدد، گھریلو تشدد یا امتیازی سلوک پر وزارتِ انسانی حقوق (1099)، NCHR اور ہائیکورٹ سے رجوع کریں۔',
      sd: 'غير قانوني حراست، تشدد يا اڻ برابري خلاف انساني حقن جي هيلپ لائين 1099، NCHR ۽ هاءِ ڪورٽ سان رابطو ڪريو.',
      ps: 'د غیر قانوني توقیف، تاوتریخوالي یا تبعیض پر وړاندې ۱۰۹۹ هیلپ لاین، NCHR او سترې/ولایتي محکمې ته عریضه وکړئ.',
      pa: 'غیر قانونی حراست، تشدد یا امتیازی سلوک تے وزارت انسانی حق (1099)، NCHR تے ہائیکورٹ کول جاؤ۔',
    },
    understandSituation:
      'Custodial abuse, illegal confinement, denial of minority/disability dignity (Constitution Arts. 9, 14, 25), domestic violence, or missing/abused children.',
    possibleLegalIssue:
      'Fundamental Constitutional Rights violations (Arts. 9, 10, 10A, 14, 25), Section 491 CrPC (unlawful detention), or provincial women/child protection laws.',
    relevantAuthorityNote:
      'Ministry of Human Rights Helpline 1099; National Commission for Human Rights (NCHR); Zainab Alert / ZARRA (1099 / Police 15 for missing children); High Court (Art. 199 Writ / Sec. 491 Habeas Corpus).',
    complaintProcessSteps: [
      'For immediate physical danger, domestic assault, or missing children, call Police Emergency 15 and Ministry of Human Rights Helpline 1099 immediately.',
      'For unlawful police/private detention, instruct a High Court or Sessions advocate immediately for a Section 491 CrPC / Article 199 Habeas Corpus bailiff raid.',
      'For systemic abuse, custodial torture, or disability access denials, file a written petition with NCHR or Provincial Human Rights Departments.',
    ],
    documentsToPrepare: [
      'Chronological statement with dates, names, detention location, and witnesses.',
      'Hospital Medico-Legal Certificate (MLC) or disability/NADRA Special CNIC documentation.',
      'Prior police/administrative complaint diary numbers.',
    ],
    officialChannelStatus:
      'Verified National Helplines: Police Emergency 15 · Ministry of Human Rights (MoHR) Helpline 1099 (https://www.mohr.gov.pk/) · National Commission for Human Rights (https://nchr.gov.pk/).',
    followUpSteps: [
      'Keep petition diary numbers and copies of any Medical/Bailiff reports safely.',
      'Urgent liberty cases require immediate High Court / Sessions Court filing rather than slow postal letters.',
    ],
    verificationStatus: 'verified_reference',
  },
  {
    id: 'act-legal-aid',
    slug: 'find-legal-aid',
    iconName: 'Scale',
    title: {
      en: 'Find Legal Aid & Pro Bono Support',
      ur: 'مفت قانونی امداد تلاش کریں',
      sd: 'مفت قانوني امداد ڳوليو',
      ps: 'وړیا حقوقي مرسته ومومئ',
      pa: 'مفت قانونی مدد لبھو',
    },
    summary: {
      en: 'Access District Legal Empowerment Committees (DLEC), Bar Council free clinics, and statutory representation.',
      ur: 'کم آمدنی والے شہری ڈسٹرکٹ لیگل ایمپاورمنٹ کمیٹیوں (DLEC) اور بار کونسل لیگل ایڈ کلینکس سے مفت مدد حاصل کریں۔',
      sd: 'ضرورتمند شهري ضلعي ليگل ايمپاورمينٽ ڪميٽين ۽ بار ڪائونسل جي مفت قانوني ڪلينڪس مان مدد حاصل ڪن.',
      ps: 'بې وزله وګړي کولی شي د ولسوالۍ حقوقي مرستې کمیټو (DLEC) او د وکیلانو اتحادیو څخه وړیا مرسته واخلي.',
      pa: 'لوڑمند شہری ڈسٹرکٹ لیگل ایمپاورمنٹ کمیٹیاں تے بار کونسل دے مفت کلینک توں مدد حاصل کر سکدے نیں۔',
    },
    understandSituation:
      'Indigent litigants, women, juveniles, or prisoners needing formal representation under Article 10A fair trial rights without being able to afford private counsel.',
    possibleLegalIssue:
      'Indigent defense and access to justice under the Law & Justice Commission of Pakistan (DLEC rules), Legal Aid and Justice Authority Act 2020, and Provincial Bar Council Free Legal Aid Rules.',
    relevantAuthorityNote:
      'District Legal Empowerment Committee (chaired by District & Sessions Judge at district courts), Provincial Bar Council Legal Aid Committees, and Women/Minority Legal Aid desks (MoHR 1099).',
    complaintProcessSteps: [
      'Organize all summons, FIRs, Nikahnama, agreements, or orders neatly by date with photocopies.',
      'Submit a brief written application stating financial hardship to the District & Sessions Judge’s DLEC office or District Bar Association Free Legal Aid Committee.',
      'If facing a criminal charge without counsel in a Sessions/Magistrate trial, inform the Judge directly in open court to request state-funded Pauper / State Counsel.',
    ],
    documentsToPrepare: [
      'Photocopies of court notices, FIR, tenancy/family documents, or bail papers.',
      'Brief income/hardship declaration and CNIC copy when filing before DLEC or Bar Committee.',
    ],
    officialChannelStatus:
      'Verified Statutory Mechanism: District Legal Empowerment Committees (DLECs) operate at District & Sessions Courts nationwide under Law & Justice Commission of Pakistan guidelines; call MoHR 1099 for human rights legal aid referrals.',
    followUpSteps: [
      'Verify any appointed lawyer’s Bar Council Advocate License ID before entrusting case files.',
      'Always keep original property deeds, cheques, and certificates safely unless ordered by a Judge.',
    ],
    verificationStatus: 'verified_reference',
  },
  {
    id: 'act-police-proc',
    slug: 'understand-police-complaint-procedures',
    iconName: 'FileText',
    title: {
      en: 'Understand Police Complaint Procedures',
      ur: 'پولیس شکایات کا طریقہ کار سمجھیں',
      sd: 'پوليس شڪايت جو طريقيڪار سمجهو',
      ps: 'د پولیس د شکایت بهیر درک کړئ',
      pa: 'پولیس شکایتاں دا طریقہ کار سمجھو',
    },
    summary: {
      en: 'Know CrPC 154 (FIR), CrPC 155 (Roznamcha), CrPC 22-A (Justice of Peace), and IG Police Complaint Helplines.',
      ur: 'ایف آئی آر (154)، روزنامچہ (155)، جسٹس آف پیس (22-A) اور آئی جی کمپلینٹ ہیلپ لائن کا فرق سمجھیں۔',
      sd: 'ايف آءِ آر (154)، روزنامچو (155)، جسٽس آف پيس (22-A) ۽ پوليس شڪايت هيلپ لائين جو فرق سمجهو.',
      ps: 'د ایف آی آر (۱۵۴)، ورځني راپور (۱۵۵)، قاضي ته عریضې (22-A) او پولیس شکایت کرښې توپیر وپېژنئ.',
      pa: 'ایف آئی آر (154)، روزنامچہ (155)، جسٹس آف پیس (22-A) تے آئی جی شکایت ہیلپ لائن دا فرق سمجھو۔',
    },
    understandSituation:
      'Knowing whether a dispute requires a cognizable FIR, a lost-document Roznamcha entry, civil court action, or an internal misconduct complaint against a police officer.',
    possibleLegalIssue:
      'Code of Criminal Procedure 1898 (Secs. 154, 155, 22-A(6), 161, 167, 173 Challan) and Police Order 2002 / Provincial Police Rules.',
    relevantAuthorityNote:
      'Local SHO -> SDPO/DPO -> Provincial IG Police Complaint Desk (e.g., Punjab 1787) -> Ex-Officio Justice of Peace (Sessions Court under Sec. 22-A(6) CrPC).',
    complaintProcessSteps: [
      'Identify whether your issue is a cognizable crime (Sec. 154 FIR), non-cognizable/lost CNIC (Sec. 155 Roznamcha), or pure civil/property/contract breach (Civil/Rent Court).',
      'Always submit a written application to the SHO first and obtain a diary number—Section 22-A petitions require proving you approached the SHO and DPO first.',
      'Against police misconduct, bribery, or unlawful arrest, complain to the DPO, Provincial Police Complaint Authority (e.g., 1787 in Punjab), or move Sec. 491 CrPC for illegal detention.',
    ],
    documentsToPrepare: [
      'Two signed copies of your written application (keep stamped/e-tag copy).',
      'Copies of supporting receipts, medical notes, video/audio evidence under Art. 164 QSO.',
    ],
    officialChannelStatus:
      'Verified Procedural Rule: Police Emergency 15 · Punjab Police IG Complaint 1787 · Judicial remedy via Ex-Officio Justice of Peace (Sec. 22-A(6) CrPC) at District & Sessions Courts across Pakistan.',
    followUpSteps: [
      'Never sign blank papers or pre-written statements you have not read carefully.',
      'Under Article 10(2) Constitution & Sec. 61 CrPC, any arrested person must be produced before a Magistrate within 24 hours.',
    ],
    verificationStatus: 'verified_reference',
  },
  {
    id: 'act-fraud',
    slug: 'report-financial-fraud',
    iconName: 'AlertTriangle',
    title: {
      en: 'Report Financial Fraud & Scams',
      ur: 'مالی فراڈ اور دھوکہ دہی کی رپورٹ',
      sd: 'مالي فراڊ ۽ دوکي بازي جي رپورٽ',
      ps: 'د مالي درغلۍ راپور ورکول',
      pa: 'مالی فراڈ تے دھوکہ دہی دی رپورٹ',
    },
    summary: {
      en: 'Dispute unauthorized bank/wallet transfers via Bank CMU -> SBP Sunwai -> Banking Mohtasib, or pursue Sec. 489-F for cheques.',
      ur: 'بینک/والٹ فراڈ پر بینک شکایت، SBP سنوائی اور بینکنگ محتسب (45 دن کا اصول) یا باؤنس چیک پر دفعہ 489-F کے اقدامات۔',
      sd: 'بئنڪ/والٽ فراڊ تي بئنڪ، SBP سنوائي ۽ بئنڪنگ محتسب، يا بائونس چيڪ تي سيڪشن 489-F تحت قدم کڻو.',
      ps: 'د بانک/والټ درغلۍ پر مهال بانک، SBP سنوايي او محتسب ته، او د چک باؤنس پر مهال ۴۸۹-F مادې له مخې اقدام وکړئ.',
      pa: 'بینک/والٹ فراڈ تے بینک، SBP سنوائی تے بینکنگ محتسب (45 دن دا اصول)، یا باؤنس چیک تے دفعہ 489-F ہیٹھ قدم چُکو۔',
    },
    understandSituation:
      'Differentiate Bank/Mobile Wallet disputes (unauthorized IBFT, ATM failure, Easypaisa/JazzCash errors) from Bounced Personal Cheques (Section 489-F PPC) or online OTP scams (PECA Sec. 14 -> NCCIA).',
    possibleLegalIssue:
      'Bank Service Disputes (Banking Mohtasib 45-day CMU rule), Electronic Fraud (PECA Sec. 14), or Dishonestly Issued Bounced Cheques (Sec. 489-F PPC + Order 37 CPC Summary Suit).',
    relevantAuthorityNote:
      'Bank/Wallet Official Helpline -> SBP Sunwai Portal -> Banking Mohtasib Pakistan (after 45 days); Online Phishing/OTP fraud -> NCCIA (1799); Personal Bounced Cheque (489-F) -> Local Police Station + District Court (Order 37 CPC).',
    complaintProcessSteps: [
      'For unauthorized bank/wallet transfers, call the official number printed on the back of your bank card IMMEDIATELY to freeze channels and log a formal Bank CMU complaint number.',
      'For online OTP/phishing scams, simultaneously file on complaint.nccia.gov.pk (Helpline 1799) attaching scammer IBFT/wallet details.',
      'For a dishonoured personal cheque: present it at the bank BEFORE 6 months expire, get an official stamped Bank Return Memo, then pursue Local Police (FIR Sec. 489-F PPC) and/or Civil Summary Suit (Order 37 CPC).',
    ],
    documentsToPrepare: [
      'Transaction IDs (TID), exact IBFT/Raast timestamps, and certified bank statement.',
      'Bank CMU complaint reference number & 45-day notice trail (mandatory before Banking Mohtasib).',
      'Original physical dishonoured cheque + original stamped Bank Return Memo + debt agreement (for 489-F).',
    ],
    officialChannelStatus:
      'Verified Channels: Your Bank Card-Back Helpline · SBP Sunwai (https://sunwai.sbp.org.pk/) · Banking Mohtasib (https://www.bankingmohtasib.gov.pk/) · NCCIA Helpline 1799 (for OTP/cyber scams).',
    followUpSteps: [
      'Never share OTPs or PINs with anyone claiming to reverse transactions.',
      'Remember the 45-day wait rule after Bank CMU filing before escalating to Banking Mohtasib.',
    ],
    verificationStatus: 'verified_reference',
  },
];

export function generateDemoComplaintGuide(input: ComplaintGuideInput): ComplaintGuide {
  const jurisdiction = getJurisdictionById(input.jurisdiction);
  const locationText = input.cityOrDistrict.trim()
    ? `${jurisdiction.name.en} — ${input.cityOrDistrict.trim()}`
    : jurisdiction.name.en;
  const catLower = input.categoryId.toLowerCase();

  let responsibleAuthorityNote =
    `Jurisdiction check in ${locationText}: Federal bodies handle national mandates (NCCIA, NADRA, Wafaqi Mohtasib, Banking Mohtasib), while provincial departments, Police, Labour Authorities, Consumer Courts, and Rent Tribunals operate under provincial law.`;
  let preparationSteps: string[] = [
    'Write a clear chronological fact sheet (exact dates, times, names, and monetary figures).',
    'Stick strictly to verifiable documented facts and attach photocopies (keeping all originals safe).',
    'Submit to the primary official office first and collect a stamped receiving copy or tracking ID.',
    'Follow the statutory escalation window if the primary office delays or refuses.',
  ];
  let documentsChecklist: string[] = [
    'Two signed copies of your written complaint/application.',
    'Photocopies of receipts, agreements, screenshots, or prior notices.',
    'CNIC copy (submit only directly to the verified official authority).',
  ];
  let informationToRecord: string[] = [
    'Exact date, time, and city/district of the incident.',
    'Names, designations, phone numbers, or bank/account IDs of opposing parties.',
    'Reference/diary numbers from any earlier applications.',
  ];
  let submissionChannelsNote =
    'Use the Find Complaint Authority directory on Haqooq Pakistan to open verified official portals and helplines for this district.';
  let professionalAssistanceAdvice =
    'Consult a licensed Pakistani advocate in your district before filing statutory court petitions (such as Sec. 22-A CrPC, Order 37 CPC, Family/Rent suits, or High Court writs).';

  if (catLower.includes('police') || catLower.includes('fir')) {
    responsibleAuthorityNote =
      `Primary Office: Concerned Police Station (SHO) under Section 154 CrPC in ${locationText}. Escalation: District SP/DPO Complaint Cell or Provincial IG Helpline (e.g., Punjab 1787), then Sessions Judge as Ex-Officio Justice of Peace (Sec. 22-A(6) CrPC).`;
    preparationSteps = [
      'Draft a concise chronological application naming the incident date, time, place, accused (if known), and witnesses—keep two signed copies.',
      'Submit the written application at the local police station and demand a stamped receiving / computer diary number.',
      'For cognizable offences, an FIR under Sec. 154 CrPC must be registered free of cost; never pay informal fees.',
      'If SHO refuses, submit a written complaint to the DPO/SP first, then instruct an advocate to file a Sec. 22-A(6) CrPC petition before the Sessions Court.',
    ];
    documentsChecklist = [
      'Two signed copies of your FIR application.',
      'Hospital MLC report (if injured) or theft/ownership bills.',
      'Unedited CCTV copy on USB (saved within 24–48 hours under Art. 164 QSO) + witness contacts.',
    ];
    submissionChannelsNote =
      'Emergency: Call 15 immediately for ongoing danger. Non-emergency FIR refusal: Police Station SHO -> District DPO/SP -> Justice of Peace (Sec. 22-A CrPC).';
  } else if (catLower.includes('cyber') || catLower.includes('blackmail')) {
    responsibleAuthorityNote =
      `Exclusive Federal Authority across Pakistan (${locationText}): National Cyber Crime Investigation Agency (NCCIA) under PECA 2016 (Secs. 3, 14, 16, 20, 21 & 24). Ordinary local police stations cannot investigate PECA cybercrimes.`;
    preparationSteps = [
      'Do NOT pay blackmailers and do NOT delete chats or block before capturing uncropped screenshots showing phone numbers, dates, and exact profile URLs.',
      'Save screen recordings, exported chats, and any JazzCash/Easypaisa/bank account details demanded by the perpetrator.',
      'Submit your complaint at https://complaint.nccia.gov.pk/ or call NCCIA Helpline 1799.',
      'Request urgent platform/PTA content takedown if non-consensual photos (Sec. 21) or impersonation profiles (Sec. 16) are live.',
    ];
    documentsChecklist = [
      'Uncropped screenshots showing exact profile URLs, account IDs, numbers, and timestamps.',
      'Saved voice notes, exported chat thread, and financial demand account numbers.',
      'Original mobile device kept unaltered for forensic verification under Art. 164 QSO.',
    ];
    submissionChannelsNote =
      'Verified Federal Portal: https://complaint.nccia.gov.pk/ · NCCIA Helpline: 1799 (transitioned from legacy FIA CCW 1991).';
  } else if (catLower.includes('salary') || catLower.includes('workplace')) {
    responsibleAuthorityNote =
      `Provincial Labour Forum in ${locationText}: District Authority under Payment of Wages Act (for manual, clerical, skilled, or teaching staff; Sec. 5 timely wages / 2-day termination settlement). For workplace harassment: internal Inquiry Committee OR directly FOSPAH / Provincial Ombudsperson (Sec. 8, 2010 Act).`;
    preparationSteps = [
      'Preserve employment proof (offer letter, bank/Easypaisa salary transfers, WhatsApp work rosters, attendance logs) outside company devices.',
      'Send a polite written email/letter demanding unpaid dues with exact dates and amounts.',
      'If unresolved, file a claim under Section 15 Payment of Wages Act before the District Labour Office (senior executives file Civil Recovery Suits).',
      'If facing workplace harassment or retaliation, file directly with FOSPAH (Federal/ICT) or Provincial Ombudsperson (Punjab 0800-00105).',
    ];
    documentsChecklist = [
      'Offer/appointment record, company ID, or work task messages.',
      'Bank/Easypaisa statements showing earlier monthly salary payments.',
      'Written demand email/registered post receipt or harassment screenshots.',
    ];
    submissionChannelsNote =
      'Labour/Wage Recovery: Provincial Labour Directorate & Authority under Payment of Wages Act. Harassment: FOSPAH (https://fospah.gov.pk/) or Provincial Ombudsperson.';
  } else if (catLower.includes('consumer')) {
    responsibleAuthorityNote =
      `Provincial Consumer Forum in ${locationText}: District Consumer Protection Council / District Consumer Court (Punjab 2005 / Sindh 2014 / KP 1997 / Balochistan 2003 / ICT 1995).`;
    preparationSteps = [
      'Preserve the original stamped invoice, warranty card, and dated photos/videos of the defect.',
      'MANDATORY PREREQUISITE: Serve a formal 15-day written notice via Pakistan Post Registered AD or courier to both the seller and manufacturer requesting repair, replacement, or refund.',
      'Wait the full 15 statutory days while preserving the courier/Registered AD dispatch proof.',
      'If unresolved after 15 days, file a claim in the District Consumer Court (note the 30-day limitation clock in Punjab).',
    ];
    documentsChecklist = [
      'Original purchase receipt / online order invoice & warranty card.',
      'Copy of the 15-day written notice PLUS Registered AD / courier dispatch receipt.',
      'Defect photos, service centre job cards, or price-overcharging proof.',
    ];
    submissionChannelsNote =
      'Mandatory Rule: Consumer Courts dismiss complaints filed without proof of a prior 15-day written notice to the seller/manufacturer.';
  } else if (catLower.includes('landlord') || catLower.includes('tenancy')) {
    responsibleAuthorityNote =
      `Provincial Tenancy Forum in ${locationText}: Local District Rent Controller / Rent Tribunal (Punjab Act 2009 / Sindh Ord. 1979 / KP / Balochistan / ICT 2001).`;
    preparationSteps = [
      'Check if your written rent agreement is registered with the Rent Registrar (mandatory in Punjab under Sec. 5–9; unregistered petitions incur a 5%–10% statutory fine).',
      'Never stop paying due rent without written consent—if the landlord refuses rent, tender via Postal Money Order and deposit with the Rent Controller.',
      'On move-out day, record a dated video walkthrough and get a signed Key Handover & Utility Clearance Receipt.',
      'If utilities are cut or deposit is withheld, apply to the District Rent Controller / Rent Tribunal; call Police 15 immediately if forcible lockout is attempted.',
    ];
    documentsChecklist = [
      'Written tenancy agreement (and Rent Registrar stamp/receipt in Punjab).',
      'Bank receipts / Money Order slips proving timely rent and paid utility bills.',
      'Security deposit receipt and signed Key Handover Receipt.',
    ];
    submissionChannelsNote =
      'Physical dispossession emergency: Police 15 (+ Sec. 9 Specific Relief restoration suit within 6 months). Rent, utility cutoff & deposit disputes: District Rent Controller / Rent Tribunal.';
  } else if (catLower.includes('public office') || catLower.includes('bribery')) {
    responsibleAuthorityNote =
      `Jurisdiction Split in ${locationText}: Federal agency delays (NADRA, Passport, FBR, DISCOs) go to Wafaqi Mohtasib (1055). Provincial department delays go to Provincial Ombudsman. Active bribe demands (Sec. 161 PPC / PCA 1947) go to Provincial ACE (provincial staff) or FIA Anti-Corruption (federal staff).`;
    preparationSteps = [
      'Verify whether the agency is Federal or Provincial—never send a provincial clerk delay to Wafaqi Mohtasib.',
      'Gather your official application token, tracking ID, paid bank challans, and dates of delay.',
      'For maladministration/delay, lodge a free complaint at Wafaqi Mohtasib (www.mohtasib.gov.pk) or your Provincial Ombudsman; for records denied >10–14 working days, file an RTI appeal.',
      'For active bribe demands, report promptly to Provincial ACE or FIA Anti-Corruption before handing cash.',
    ];
    documentsChecklist = [
      'Application tracking token / receipt and paid government fee challans.',
      'Written chronology of office visits and officer designations.',
      'Copy of RTI request receipt if requesting withheld public files.',
    ];
    submissionChannelsNote =
      'Wafaqi Mohtasib: Helpline 1055 (https://www.mohtasib.gov.pk/). Provincial departments: Respective Provincial Ombudsman or Provincial ACE.';
  } else if (catLower.includes('financial') || catLower.includes('banking')) {
    responsibleAuthorityNote =
      `Tiered Financial Redressal in ${locationText}: (1) Bank/Wallet Complaint Management Unit (CMU) -> (2) SBP Sunwai Portal -> (3) Banking Mohtasib (45-day bank notice required). Note: Personal bounced cheques fall under Sec. 489-F PPC (Police) & Order 37 CPC (Civil Court), while online OTP scams go to NCCIA (1799).`;
    preparationSteps = [
      'For bank/mobile wallet unauthorized transfers: immediately call the official number printed on your physical bank card to freeze accounts and get a CMU complaint number.',
      'If an online OTP/phishing scam occurred, report immediately on https://complaint.nccia.gov.pk/ (Helpline 1799).',
      'If your bank fails to resolve a service/fraud complaint within 45 days, escalate to SBP Sunwai and Banking Mohtasib Pakistan.',
      'For a bounced personal cheque (Sec. 489-F PPC): ensure bank presentation before 6 months, obtain stamped Bank Return Memo, and approach Police / Civil Order 37 Court.',
    ];
    documentsChecklist = [
      'Bank CMU complaint reference number, transaction IDs (TID), and certified bank statement.',
      'NCCIA complaint reference (if online phishing/OTP scam).',
      'Original dishonoured cheque + original stamped Bank Return Memo (if 489-F cheque dispute).',
    ];
    submissionChannelsNote =
      'SBP Sunwai: https://sunwai.sbp.org.pk/ · Banking Mohtasib: https://www.bankingmohtasib.gov.pk/ (requires prior 45-day bank complaint) · Cyber scams: NCCIA 1799.';
  }

  return {
    issueDescription: `Pakistani legal preparation guide for "${input.categoryId}" (${input.authorityType}) in ${locationText}.`,
    responsibleAuthorityNote,
    jurisdictionReminder: `Selected jurisdiction: ${locationText}. Statutory rules and courts vary between Federal, ICT, Punjab, Sindh, KP, Balochistan, GB, and AJK.`,
    preparationSteps,
    documentsChecklist,
    informationToRecord,
    submissionChannelsNote,
    followUpGuidance: [
      'Preserve your complaint diary number, tracking ID, and courier receipts securely.',
      'Track limitation clocks carefully (e.g., 15-day consumer notice / 30-day suit, 45-day Banking Mohtasib prerequisite, 6-month Sec. 9 dispossession or cheque staleness).',
    ],
    professionalAssistanceAdvice,
    verificationStatus: 'verified_reference',
  };
}
