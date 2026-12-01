import type { SupportedLocale } from '../types/legal';

export interface VoiceUiStrings {
  title: string;
  tagline: string;
  pushToTalk: string;
  liveVoice: string;
  endSession: string;
  closeLabel: string;
  privacyTitle: string;
  privacyWarning: string;
  states: {
    tapToSpeak: string;
    allowMicToSpeak: string;
    listening: string;
    liveListening: string;
    transcribing: string;
    analyzingStages: [string, string, string];
    preparing: string;
    speaking: string;
    paused: string;
    completed: string;
    errorFallback: string;
  };
  buttons: {
    allowMicAndSpeak: string;
    speakQuestion: string;
    askFollowUp: string;
    stopAndTranscribe: string;
    cancel: string;
    reset: string;
    analyzeQuestion: string;
    pause: string;
    resume: string;
    replayFull: string;
    stopAudio: string;
    listen: string;
    playing: string;
  };
  labels: {
    aiVoice: string;
    reviewTranscript: string;
    typeOrTranscript: string;
    autoAnalyzeClear: string;
    placeholder: string;
    speed: string;
    autoplayNotice: string;
  };
}

export const VOICE_UI_STRINGS: Record<SupportedLocale, VoiceUiStrings> = {
  en: {
    title: 'Haqooq AI Voice Assistant',
    tagline: 'Speak Freely. Understand Your Rights.',
    pushToTalk: 'Push-to-Talk',
    liveVoice: 'Live Voice',
    endSession: 'End Session',
    closeLabel: 'Close voice assistant',
    privacyTitle: 'Voice Privacy & Provider Notice',
    privacyWarning:
      'Your voice is processed to understand your question and provide a response. Avoid sharing passwords, OTPs, financial credentials, or unnecessary sensitive personal information.',
    states: {
      tapToSpeak: 'Tap Speak to ask your legal question',
      allowMicToSpeak: 'Tap Allow Microphone & Speak, or type below',
      listening: "I'm listening...",
      liveListening: 'Live listening — speak naturally...',
      transcribing: 'Understanding your words...',
      analyzingStages: [
        'Understanding your legal issue...',
        'Checking verified Pakistani statutes & official authorities...',
        'Preparing structured legal guidance...',
      ],
      preparing: 'Preparing your answer...',
      speaking: 'Speaking...',
      paused: 'Playback paused',
      completed: 'Your answer is ready.',
      errorFallback: 'Something needs your attention.',
    },
    buttons: {
      allowMicAndSpeak: 'Allow Microphone & Speak',
      speakQuestion: 'Speak Legal Question',
      askFollowUp: 'Ask Follow-Up by Voice',
      stopAndTranscribe: 'Stop & Transcribe',
      cancel: 'Cancel',
      reset: 'Reset',
      analyzeQuestion: 'Analyze Legal Question',
      pause: 'Pause',
      resume: 'Resume',
      replayFull: 'Replay Full Answer',
      stopAudio: 'Stop Audio',
      listen: 'Listen',
      playing: 'Playing',
    },
    labels: {
      aiVoice: 'AI Voice',
      reviewTranscript: 'Review or Edit Question Before Analyzing',
      typeOrTranscript: 'Transcript / Type Your Question Anytime',
      autoAnalyzeClear: 'Auto-analyze clear speech',
      placeholder:
        'Speak using the microphone above, or type your question in English, Urdu, Roman Urdu, Sindhi, Pashto, or Punjabi...',
      speed: 'Speed',
      autoplayNotice: 'Browser paused automatic audio start. Press Resume to listen.',
    },
  },
  ur: {
    title: 'حقوق AI وائس اسسٹنٹ',
    tagline: 'آزادانہ بولیں۔ اپنے حقوق سمجھیں۔',
    pushToTalk: 'پش ٹو ٹاک',
    liveVoice: 'لائیو گفتگو',
    endSession: 'سیشن ختم کریں',
    closeLabel: 'وائس اسسٹنٹ بند کریں',
    privacyTitle: 'وائس پرائیویسی اور سروس کی اطلاع',
    privacyWarning:
      'آپ کی آواز صرف آپ کے سوال کو سمجھنے اور قانونی رہنمائی فراہم کرنے کے لیے استعمال ہوتی ہے۔ براہِ کرم پاس ورڈ، او ٹی پی، بینک پن یا غیر ضروری ذاتی تفصیلات نہ بولیں۔',
    states: {
      tapToSpeak: 'اپنا قانونی سوال پوچھنے کے لیے بولیں دبائیں',
      allowMicToSpeak: 'مائیکروفون کی اجازت دے کر بولیں، یا نیچے ٹائپ کریں',
      listening: 'میں آپ کی بات سن رہا ہوں۔',
      liveListening: 'لائیو سن رہا ہوں — قدرتی انداز میں بولیں...',
      transcribing: 'آپ کے الفاظ سمجھ رہا ہوں...',
      analyzingStages: [
        'آپ کا قانونی مسئلہ سمجھ رہا ہوں...',
        'پاکستانی قوانین اور متعلقہ شکایت ادارے تلاش کر رہا ہوں...',
        'واضح اور مستند رہنمائی تیار کر رہا ہوں...',
      ],
      preparing: 'آپ کا جواب تیار ہو رہا ہے...',
      speaking: 'جواب سنایا جا رہا ہے...',
      paused: 'آواز روکی گئی ہے',
      completed: 'آپ کا جواب تیار ہے۔',
      errorFallback: 'براہِ کرم دوبارہ کوشش کریں یا نیچے ٹائپ کریں۔',
    },
    buttons: {
      allowMicAndSpeak: 'مائیکروفون آن کریں اور بولیں',
      speakQuestion: 'قانونی سوال بولیں',
      askFollowUp: 'مزید سوال بول کر پوچھیں',
      stopAndTranscribe: 'رکیں اور متن بنائیں',
      cancel: 'منسوخ کریں',
      reset: 'دوبارہ شروع کریں',
      analyzeQuestion: 'قانونی تجزیہ حاصل کریں',
      pause: 'وقفہ',
      resume: 'جاری رکھیں',
      replayFull: 'مکمل جواب دوبارہ سنیں',
      stopAudio: 'آواز بند کریں',
      listen: 'سنیں',
      playing: 'چل رہا ہے',
    },
    labels: {
      aiVoice: 'AI آواز',
      reviewTranscript: 'تجزیے سے پہلے اپنے سوال کا متن چیک یا درست کریں',
      typeOrTranscript: 'تحریری سوال / ٹرانسکرپٹ',
      autoAnalyzeClear: 'واضح آواز پر خودکار تجزیہ',
      placeholder:
        'اوپر مائیکروفون سے بولیں یا انگریزی، اردو، رومن اردو، سندھی، پشتو یا پنجابی میں سوال لکھیں...',
      speed: 'رفتار',
      autoplayNotice: 'براؤزر نے آٹو پلے روک دیا۔ سننے کے لیے جاری رکھیں دبائیں۔',
    },
  },
  sd: {
    title: 'حقوق AI وائس اسسٽنٽ',
    tagline: 'آزاديءَ سان ڳالهايو. پنهنجا حق سمجهو.',
    pushToTalk: 'پش ٽو ٽاڪ',
    liveVoice: 'لائيو آواز',
    endSession: 'سيشن ختم ڪريو',
    closeLabel: 'وائس اسسٽنٽ بند ڪريو',
    privacyTitle: 'آواز جي رازداري بابت اطلاع',
    privacyWarning:
      'توهان جو آواز صرف توهان جي سوال کي سمجهڻ ۽ قانوني رهنمائي ڏيڻ لاءِ استعمال ٿيندو آهي. مهرباني ڪري پاسورڊ، او ٽي پي يا بينڪ معلومات شيئر نه ڪريو.',
    states: {
      tapToSpeak: 'قانوني سوال پڇڻ لاءِ ڳالهايو بٽڻ دٻايو',
      allowMicToSpeak: 'مائڪروفون جي اجازت ڏئي ڳالهايو، يا هيٺ لکو',
      listening: 'آئون توهان جي ڳالهه ٻڌي رهيو آهيان...',
      liveListening: 'لائيو ٻڌي رهيو آهيان — آزاديءَ سان ڳالهايو...',
      transcribing: 'توهان جا لفظ سمجهي رهيو آهيان...',
      analyzingStages: [
        'توهان جو قانوني مسئلو سمجهي رهيو آهيان...',
        'پاڪستاني قانون ۽ لاڳاپيل ادارا چيڪ ڪري رهيو آهيان...',
        'واضح قانوني رهنمائي تيار ڪري رهيو آهيان...',
      ],
      preparing: 'جواب تيار ٿي رهيو آهي...',
      speaking: 'جواب ٻڌائي رهيو آهيان...',
      paused: 'آواز رڪيل آهي',
      completed: 'توهان جو جواب تيار آهي.',
      errorFallback: 'مهرباني ڪري ٻيهر ڪوشش ڪريو يا هيٺ لکو.',
    },
    buttons: {
      allowMicAndSpeak: 'مائڪروفون کوليو ۽ ڳالهايو',
      speakQuestion: 'قانوني سوال ڳالهايو',
      askFollowUp: 'وڌيڪ سوال ڳالهايو',
      stopAndTranscribe: 'روڪيو ۽ متن ٺاهيو',
      cancel: 'رد ڪريو',
      reset: 'ري سيٽ',
      analyzeQuestion: 'قانوني تجزيو حاصل ڪريو',
      pause: 'روڪيو',
      resume: 'جاري رکو',
      replayFull: 'مڪمل جواب ٻيهر ٻڌو',
      stopAudio: 'آواز بند ڪريو',
      listen: 'ٻڌو',
      playing: 'هلي رهيو آهي',
    },
    labels: {
      aiVoice: 'AI آواز',
      reviewTranscript: 'تجزيي کان اڳ لکيل سوال چيڪ يا درست ڪريو',
      typeOrTranscript: 'ٽرانسڪرپٽ / سوال لکو',
      autoAnalyzeClear: 'صاف آواز تي پاڻمرادو تجزيو',
      placeholder: 'مٿي مائڪروفون سان ڳالهايو يا هيٺ پنهنجو سوال لکو...',
      speed: 'رفتار',
      autoplayNotice: 'آواز ٻڌڻ لاءِ جاري رکو دٻايو.',
    },
  },
  ps: {
    title: 'حقوق AI غږیز مرستیال',
    tagline: 'په آزاده توګه وغږېږئ. خپل حقونه وپېژنئ.',
    pushToTalk: 'فشار او خبرې',
    liveVoice: 'ژوندی غږ',
    endSession: 'غونډه پای ته ورسوئ',
    closeLabel: 'غږیز مرستیال بند کړئ',
    privacyTitle: 'د غږ د محرمیت خبرتیا',
    privacyWarning:
      'ستاسو غږ یوازې ستاسو د پوښتنې د پوهېدو او قانوني لارښوونې لپاره کارول کېږي. مهرباني وکړئ پاسورډونه، او ټي پي، یا بانکي معلومات مه شریکوئ.',
    states: {
      tapToSpeak: 'د قانوني پوښتنې لپاره خبرې پیل کړئ',
      allowMicToSpeak: 'مایکروفون ته اجازه ورکړئ او وغږېږئ، یا لاندې ولیکئ',
      listening: 'زه ستاسو خبرې اورم...',
      liveListening: 'ژوندی اورېدل — په طبیعي ډول وغږېږئ...',
      transcribing: 'ستاسو په کلمو پوهېږم...',
      analyzingStages: [
        'ستاسو قانوني موضوع درک کوم...',
        'پاکستاني قوانین او اړوندې ادارې ګورم...',
        'مستند قانوني لارښود چمتو کوم...',
      ],
      preparing: 'ستاسو ځواب چمتو کېږي...',
      speaking: 'غږیز ځواب...',
      paused: 'غږ ودرول شو',
      completed: 'ستاسو ځواب چمتو دی.',
      errorFallback: 'مهرباني وکړئ بیا هڅه وکړئ یا لاندې ولیکئ.',
    },
    buttons: {
      allowMicAndSpeak: 'مایکروفون پرانیزئ او وغږېږئ',
      speakQuestion: 'قانوني پوښتنه وکړئ',
      askFollowUp: 'بله پوښتنه په غږ کې وکړئ',
      stopAndTranscribe: 'ودروئ او متن جوړ کړئ',
      cancel: 'لغوه کول',
      reset: 'بیا پیل',
      analyzeQuestion: 'قانوني تحلیل ترلاسه کړئ',
      pause: 'وقفه',
      resume: 'دوام ورکړئ',
      replayFull: 'بشپړ ځواب بیا واورئ',
      stopAudio: 'غږ بند کړئ',
      listen: 'واورئ',
      playing: 'چلېږي',
    },
    labels: {
      aiVoice: 'د AI غږ',
      reviewTranscript: 'د تحلیل مخکې لیکل شوې پوښتنه وګورئ یا سمه کړئ',
      typeOrTranscript: 'متن / خپله پوښتنه ولیکئ',
      autoAnalyzeClear: 'په روښانه غږ کې اتومات تحلیل',
      placeholder: 'پورته په مایکروفون وغږېږئ یا لاندې خپله پوښتنه ولیکئ...',
      speed: 'چټکتیا',
      autoplayNotice: 'د اورېدو لپاره دوام ورکړئ کېکاږئ.',
    },
  },
  pa: {
    title: 'حقوق AI وائس اسسٹنٹ',
    tagline: 'کھل کے بولو۔ اپنے حق سمجھو۔',
    pushToTalk: 'پش ٹو ٹاک',
    liveVoice: 'لائیو گل بات',
    endSession: 'سیشن مکائو',
    closeLabel: 'وائس اسسٹنٹ بند کرو',
    privacyTitle: 'آواز دی رازداری بارے اطلاع',
    privacyWarning:
      'تہاڈی آواز صرف تہاڈا سوال سمجھن تے قانونی رہنمائی دین لئی ورتی جاندی اے۔ مہربانی کرکے پاس ورڈ، او ٹی پی یا بینک دی جانکاری نہ بولو۔',
    states: {
      tapToSpeak: 'اپنا قانونی سوال پچھن لئی بولو دباؤ',
      allowMicToSpeak: 'مائیکروفون دی اجازت دیو تے بولو، یا تھلے لکھو',
      listening: 'میں تہاڈی گل سن رہیا ہاں...',
      liveListening: 'لائیو سن رہیا ہاں — آرام نال بولو...',
      transcribing: 'تہاڈے لفظ سمجھ رہیا ہاں...',
      analyzingStages: [
        'تہاڈا قانونی مسئلہ سمجھ رہیا ہاں...',
        'پاکستانی قانون تے متعلقہ شکایت ادارے لبھ رہیا ہاں...',
        'صاف تے مستند رہنمائی تیار کر رہیا ہاں...',
      ],
      preparing: 'تہاڈا جواب تیار ہو رہیا اے...',
      speaking: 'جواب سنایا جا رہیا اے...',
      paused: 'آواز روکی گئی اے',
      completed: 'تہاڈا جواب تیار اے۔',
      errorFallback: 'مہربانی کرکے دوبارہ کوشش کرو یا تھلے لکھو۔',
    },
    buttons: {
      allowMicAndSpeak: 'مائیکروفون آن کرو تے بولو',
      speakQuestion: 'قانونی سوال بولو',
      askFollowUp: 'ہور سوال بول کے پچھو',
      stopAndTranscribe: 'روکو تے لکھت بناؤ',
      cancel: 'منسوخ',
      reset: 'دوبارہ شروع',
      analyzeQuestion: 'قانونی تجزیہ لوو',
      pause: 'رکو',
      resume: 'جاری رکھو',
      replayFull: 'پورا جواب فیر سنو',
      stopAudio: 'آواز بند کرو',
      listen: 'سنو',
      playing: 'چل رہیا اے',
    },
    labels: {
      aiVoice: 'AI آواز',
      reviewTranscript: 'تجزیے توں پہلے اپنا سوال چیک یا درست کرو',
      typeOrTranscript: 'لکھت / اپنا سوال لکھو',
      autoAnalyzeClear: 'صاف آواز تے آپے تجزیہ',
      placeholder: 'اتّے مائیکروفون نال بولو یا تھلے اپنا سوال لکھو...',
      speed: 'رفتار',
      autoplayNotice: 'سنن لئی جاری رکھو دباؤ۔',
    },
  },
};
