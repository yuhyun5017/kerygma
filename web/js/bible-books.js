/* =====================================================================
   kerygma — 66권 성경 메타데이터 & 언어 레지스트리
   구약 39권 + 신약 27권 = 총 66권
   ===================================================================== */

window.CORE_ORDER_BY_TESTAMENT = {
  // 구약: 개역한글 -> 히브리어 -> 헬라어 -> 아랍어 -> 영어
  OT: ['ko', 'he', 'el', 'ar', 'en'],
  // 신약: 개역한글 -> 헬라어 -> 히브리어 -> 아랍어 -> 영어
  NT: ['ko', 'el', 'he', 'ar', 'en']
};

window.LANGUAGES = [
  // Core 5
  {
    code: 'ko',
    group: 'core',
    name: '개역한글',
    nativeName: '한국어 (개역한글)',
    editionOT: '1961 개역한글판 (KRV)',
    editionNT: '1961 개역한글판 (KRV)',
    dir: 'ltr',
    ttsLang: 'ko-KR',
    apiLang: 'ko',
    bollsPreferred: ['KRV', 'RNKSV'],
    helloaoLangs: ['kor']
  },
  {
    code: 'he',
    group: 'core',
    name: '히브리어',
    nativeName: 'עברית',
    editionOT: 'Westminster Leningrad Codex (WLC)',
    editionNT: 'Delitzsch Hebrew NT / 현대 히브리어',
    dir: 'rtl',
    ttsLang: 'he-IL',
    apiLang: 'he',
    bollsPreferred: ['WLC', 'OSHB'],
    helloaoLangs: ['heb', 'hbo']
  },
  {
    code: 'el',
    group: 'core',
    name: '헬라어',
    nativeName: 'Ελληνικά',
    editionOT: '칠십인역 (LXX / Septuagint)',
    editionNT: 'Textus Receptus / SBLGNT (코이네 헬라어)',
    dir: 'ltr',
    ttsLang: 'el-GR',
    apiLang: 'el',
    bollsPreferred: ['LXX', 'TR', 'SBLGNT', 'WH', 'TISCH'],
    helloaoLangs: ['grc', 'ell']
  },
  {
    code: 'ar',
    group: 'core',
    name: '아랍어',
    nativeName: 'العربية',
    editionOT: 'Arabic Van Dyck (SVD) / Ketab El Hayat',
    editionNT: 'Arabic Van Dyck (SVD) / Ketab El Hayat',
    dir: 'rtl',
    ttsLang: 'ar-SA',
    apiLang: 'ar',
    bollsPreferred: ['SVD', 'NAV', 'ALAB'],
    helloaoLangs: ['arb', 'ara']
  },
  {
    code: 'en',
    group: 'core',
    name: '영어',
    nativeName: 'English',
    editionOT: 'KJV / BSB / WEB',
    editionNT: 'KJV / BSB / WEB',
    dir: 'ltr',
    ttsLang: 'en-US',
    apiLang: 'en',
    bollsPreferred: ['KJV', 'ESV', 'NKJV', 'WEB', 'BSB'],
    helloaoLangs: ['eng']
  },

  // Required Foreign Resident Languages in Korea (필수 포함)
  {
    code: 'uz',
    group: 'required_foreign',
    flag: '🇺🇿',
    name: '우즈벡어',
    nativeName: "O'zbekcha",
    editionOT: "Muqaddas Kitob (Uzbek)",
    editionNT: "Muqaddas Kitob (Uzbek)",
    dir: 'ltr',
    ttsLang: 'uz-UZ',
    apiLang: 'uz',
    bollsPreferred: ['UZB', 'UZB2013', 'UZ'],
    helloaoLangs: ['uzb', 'uzn']
  },
  {
    code: 'fa',
    group: 'required_foreign',
    flag: '🇮🇷',
    name: '이란어 (페르시아어)',
    nativeName: 'فارسی',
    editionOT: 'Persian Contemporary / Old Persian (OPCB)',
    editionNT: 'Persian Contemporary / Old Persian (OPCB)',
    dir: 'rtl',
    ttsLang: 'fa-IR',
    apiLang: 'fa',
    bollsPreferred: ['PCB', 'POV', 'TPV', 'NMV', 'FARS'],
    helloaoLangs: ['pes', 'fas']
  },
  {
    code: 'si',
    group: 'required_foreign',
    flag: '🇱🇰',
    name: '스리랑카어 (싱할라어)',
    nativeName: 'සිංහල',
    editionOT: 'Sinhala Bible (ශුද්ධ බයිබලය)',
    editionNT: 'Sinhala Bible (ශුද්ධ බයිබලය)',
    dir: 'ltr',
    ttsLang: 'si-LK',
    apiLang: 'si',
    bollsPreferred: ['SIN', 'SRO', 'SNH'],
    helloaoLangs: ['sin']
  },

  // Additional Foreign Resident Languages in Korea
  {
    code: 'ta',
    group: 'extra_foreign',
    flag: '🇱🇰',
    name: '스리랑카 타밀어',
    nativeName: 'தமிழ்',
    editionOT: 'Tamil Bible (தமிழ் வேதாகமம்)',
    editionNT: 'Tamil Bible (தமிழ் வேதாகமம்)',
    dir: 'ltr',
    ttsLang: 'ta-LK',
    apiLang: 'ta',
    bollsPreferred: ['TAM', 'TB', 'IRV'],
    helloaoLangs: ['tam']
  },
  {
    code: 'zh',
    group: 'extra_foreign',
    flag: '🇨🇳',
    name: '중국어 (간체)',
    nativeName: '中文 (简体)',
    editionOT: '和合本 (CUV)',
    editionNT: '和合本 (CUV)',
    dir: 'ltr',
    ttsLang: 'zh-CN',
    apiLang: 'zh-CN',
    bollsPreferred: ['CUV', 'CUNP', 'CUPS'],
    helloaoLangs: ['cmn', 'zho']
  },
  {
    code: 'vi',
    group: 'extra_foreign',
    flag: '🇻🇳',
    name: '베트남어',
    nativeName: 'Tiếng Việt',
    editionOT: 'Kinh Thánh (Vietnamese 1925)',
    editionNT: 'Kinh Thánh (Vietnamese 1925)',
    dir: 'ltr',
    ttsLang: 'vi-VN',
    apiLang: 'vi',
    bollsPreferred: ['VI1934', 'VIE', 'NVB', 'BPT'],
    helloaoLangs: ['vie']
  },
  {
    code: 'th',
    group: 'extra_foreign',
    flag: '🇹🇭',
    name: '태국어',
    nativeName: 'ภาษาไทย',
    editionOT: 'Thai KJV (พระคัมภีร์)',
    editionNT: 'Thai KJV (พระคัมภีร์)',
    dir: 'ltr',
    ttsLang: 'th-TH',
    apiLang: 'th',
    bollsPreferred: ['THKJV', 'TNCV', 'TH'],
    helloaoLangs: ['tha']
  },
  {
    code: 'mn',
    group: 'extra_foreign',
    flag: '🇲🇳',
    name: '몽골어',
    nativeName: 'Монгол',
    editionOT: 'Монгол Библи (АББ)',
    editionNT: 'Монгол Библи (АББ)',
    dir: 'ltr',
    ttsLang: 'mn-MN',
    apiLang: 'mn',
    bollsPreferred: ['MNG', 'ABBM', 'MON'],
    helloaoLangs: ['khk', 'mon']
  },
  {
    code: 'tl',
    group: 'extra_foreign',
    flag: '🇵🇭',
    name: '필리핀어 (타갈로그)',
    nativeName: 'Tagalog / Filipino',
    editionOT: 'Ang Dating Biblia (ADB)',
    editionNT: 'Ang Dating Biblia (ADB)',
    dir: 'ltr',
    ttsLang: 'tl-PH',
    apiLang: 'tl',
    bollsPreferred: ['ADB', 'TGL', 'MBB', 'ABTAG'],
    helloaoLangs: ['tgl', 'fil']
  },
  {
    code: 'id',
    group: 'extra_foreign',
    flag: '🇮🇩',
    name: '인도네시아어',
    nativeName: 'Bahasa Indonesia',
    editionOT: 'Terjemahan Baru (TB)',
    editionNT: 'Terjemahan Baru (TB)',
    dir: 'ltr',
    ttsLang: 'id-ID',
    apiLang: 'id',
    bollsPreferred: ['TB', 'ITB', 'TSI'],
    helloaoLangs: ['ind']
  },
  {
    code: 'ne',
    group: 'extra_foreign',
    flag: '🇳🇵',
    name: '네팔어',
    nativeName: 'नेपाली',
    editionOT: 'Nepali Bible (पवित्र बाइबल)',
    editionNT: 'Nepali Bible (पवित्र बाइबल)',
    dir: 'ltr',
    ttsLang: 'ne-NP',
    apiLang: 'ne',
    bollsPreferred: ['NEP', 'NPV', 'NNRV'],
    helloaoLangs: ['npi', 'nep']
  },
  {
    code: 'km',
    group: 'extra_foreign',
    flag: '🇰🇭',
    name: '캄보디아어 (크메르)',
    nativeName: 'ភាសាខ្មែរ',
    editionOT: 'Khmer Bible (ព្រះគម្ពីរ)',
    editionNT: 'Khmer Bible (ព្រះគម្ពីរ)',
    dir: 'ltr',
    ttsLang: 'km-KH',
    apiLang: 'km',
    bollsPreferred: ['KHM', 'KSV', 'KCB'],
    helloaoLangs: ['khm']
  },
  {
    code: 'my',
    group: 'extra_foreign',
    flag: '🇲🇲',
    name: '미얀마어 (버마어)',
    nativeName: 'မြန်မာဘာသာ',
    editionOT: 'Judson Burmese Bible',
    editionNT: 'Judson Burmese Bible',
    dir: 'ltr',
    ttsLang: 'my-MM',
    apiLang: 'my',
    bollsPreferred: ['MYA', 'JUD', 'BUR'],
    helloaoLangs: ['mya']
  },
  {
    code: 'ru',
    group: 'extra_foreign',
    flag: '🇷🇺',
    name: '러시아어',
    nativeName: 'Русский',
    editionOT: 'Синодальный перевод (SYNOD)',
    editionNT: 'Синодальный перевод (SYNOD)',
    dir: 'ltr',
    ttsLang: 'ru-RU',
    apiLang: 'ru',
    bollsPreferred: ['SYNOD', 'RSP', 'NRT'],
    helloaoLangs: ['rus']
  },
  {
    code: 'ja',
    group: 'extra_foreign',
    flag: '🇯🇵',
    name: '일본어',
    nativeName: '日本語',
    editionOT: '口語訳 (Kougo)',
    editionNT: '口語訳 (Kougo)',
    dir: 'ltr',
    ttsLang: 'ja-JP',
    apiLang: 'ja',
    bollsPreferred: ['JLB', 'KOUGO', 'JA'],
    helloaoLangs: ['jpn']
  }
];

window.LANG_MAP = Object.fromEntries(window.LANGUAGES.map(l => [l.code, l]));

// Helper to compactly define all 66 Bible books with deep book-level theology
function makeBook(data) {
  return data;
}

window.BIBLE_BOOKS = [
  // ======================== 구약 39권 (OT) ========================
  // 오경 (5)
  makeBook({ id: 1, code: 'GEN', wldeh: 'genesis', ko: '창세기', abbr: ['창', '창세'], en: 'Genesis', testament: 'OT', category: '오경 (모세오경)', chapters: 50,
    author: '모세 (전통적 저자)', date: '주전 1445~1405년경 (출애굽 후 광야 시기)', recipients: '애굽의 우상과 종살이에서 해방되어 약속의 땅으로 향하는 이스라엘 공동체',
    theme: '천지 창조, 인간의 타락, 아브라함의 언약과 선택의 구속사 출발', keyVerse: '창세기 1:1',
    theology: {
      godWill: '노예였던 이스라엘에게 세계의 참 창조주가 여호와이심을 선포하시어, 세상의 신화가 아닌 하나님의 언약과 섭리 안에서 자기 정체성과 사명을 회복하게 하신다.',
      context: '고대 근동의 창조 신화(에누마 엘리시 등)와 가나안의 다신교적 풍요 종교가 지배하던 세계 속에서, 유일신 창조와 인간 존엄, 언약의 시작을 선명히 대조 증언한다.',
      biblical: '창조→타락→홍수→바벨→족장 언약으로 이어지는 구속사의 서곡이며, 여자의 후손(3:15)과 아브라함의 씨(12:3) 약속은 예수 그리스도 안에서 완성된다.',
      systematic: '무로부터의 창조(creatio ex nihilo), 삼위일체적 창조 사역, 하나님의 형상(Imago Dei), 원죄와 보편적 타락, 은혜 언약과 신적 섭리 교리의 근간을 이룬다.',
      historical: '초대 교부들(이레나이우스, 아우구스티누스)부터 종교개혁자들(루터, 칼빈)까지 창세기를 하나님의 선한 창조와 타락, 은혜의 구원을 밝히는 해석의 출발점으로 삼았다.',
      practical: '우리의 삶과 가정, 일터와 생태계는 모두 하나님께 속한 선한 창조 세계이다. 기복적 불안을 넘어 창조주와 언약의 하나님을 신뢰하며 모든 민족의 복의 통로로 살아가게 한다.'
    }
  }),
  makeBook({ id: 2, code: 'EXO', wldeh: 'exodus', ko: '출애굽기', abbr: ['출', '출애'], en: 'Exodus', testament: 'OT', category: '오경 (모세오경)', chapters: 40,
    author: '모세', date: '주전 1445~1405년경', recipients: '출애굽 1·2세대 이스라엘 백성',
    theme: '구속(해방), 시내산 언약, 율법과 성막의 임재', keyVerse: '출애굽기 3:14',
    theology: {
      godWill: '압제 속에 신음하는 백성의 부르짖음을 들으시는 하나님께서 구원자 되심을 알리시고, 제사장 나라로 부르셔서 거룩한 임재 안에 살게 하시려는 뜻이다.',
      context: '강력한 제국 애굽의 바로 왕이 신적 권위로 군림하던 시대, 열 재앙과 홍해 도하는 피조 세계의 모든 권세 위에 계신 여호와의 주권을 드러낸다.',
      biblical: '유월절 어린양과 출애굽 구원은 신약에서 그리스도의 십자가 대속과 부활을 통한 새 출애굽의 가장 핵심적인 모형(typology)이다.',
      systematic: '구속론(대속·해방), 신론(스스로 있는 자 야웨), 율법과 은혜의 관계(구원받은 백성에게 주어지는 언약 율법), 성막의 임재와 성화론을 정립한다.',
      historical: '흑인 해방 신앙, 한국의 일제강점기 신앙 등 역사 속 억압받는 교회마다 출애굽기는 해방과 소망의 경전으로 읽혔다.',
      practical: '우리 삶의 우상과 얽매임에서 건지신 은혜를 먼저 기억할 때, 순종은 짐이 아니라 자유의 노래가 된다. 이웃의 아픔과 부르짖음에 공감하는 공동체적 윤리로 이어진다.'
    }
  }),
  makeBook({ id: 3, code: 'LEV', wldeh: 'leviticus', ko: '레위기', abbr: ['레', '레위'], en: 'Leviticus', testament: 'OT', category: '오경 (모세오경)', chapters: 27,
    author: '모세', date: '주전 1445~1405년경', recipients: '거룩한 하나님 앞에 나아가는 제사장들과 이스라엘 백성',
    theme: '거룩하신 하나님과 죄인이 함께 거하는 속죄·제사·거룩한 삶', keyVerse: '레위기 19:2',
    theology: {
      godWill: '내가 거룩하니 너희도 거룩할지어다. 하나님은 죄를 가볍게 여기지 않으시면서도 대속의 제사를 통해 죄인과 다시 화목하고 동행하시길 원하신다.',
      context: '시내산 아래 성막이 완성된 직후, 광야의 공동체가 제의와 일상(식생활·사회정의·안식년·희년)에서 거룩성을 유지해야 했던 상황이다.',
      biblical: '5대 제사와 대속죄일(16장)은 히브리서가 증언하듯 단번에 자신을 드리신 대제사장 예수 그리스도의 완전한 속죄 사역을 예표한다.',
      systematic: '속죄론(피의 대속과 화목), 하나님의 거룩하심과 공의, 성화론, 예배학과 사회 정의(희년 정신)의 통합적 기초를 제공한다.',
      historical: '초대 교회는 레위기를 그리스도론적 모형론으로 해석했고, 종교개혁 전통은 율법의 의식법이 그리스도 안에서 성취되었으나 거룩의 정신은 지속됨을 가르쳤다.',
      practical: '예배당 안의 경건과 일상의 정직함, 약자를 돌보는 사회적 정의가 분리되지 않는다. 하나님의 거룩하심을 닮는 삶의 질서(안식과 나눔)를 실천하게 한다.'
    }
  }),
  makeBook({ id: 4, code: 'NUM', wldeh: 'numbers', ko: '민수기', abbr: ['민', '민수'], en: 'Numbers', testament: 'OT', category: '오경 (모세오경)', chapters: 36,
    author: '모세', date: '주전 1405년경', recipients: '광야 40년을 지나 가나안 입성을 앞둔 새 세대 이스라엘',
    theme: '광야의 시험 속에서도 언약을 신실하게 이루시는 하나님의 동행', keyVerse: '민수기 6:24-26',
    theology: {
      godWill: '불순종과 원망으로 흔들리는 인간을 징계하시되 결코 버리지 않으시며, 새 세대를 빚어 약속의 땅으로 인도하시는 신실한 하나님을 알게 하신다.',
      context: '시내산에서 모압 평지까지 약 40년간의 광야 여정 동안 세대교체가 이루어지며 군사·신앙 공동체로 재편되던 시대적 상황이다.',
      biblical: '광야의 만나, 반석의 물, 놋뱀(21장)은 신약(요 3:14, 고전 10장)에서 그리스도의 구원과 교회의 순례 신앙으로 직접 연결된다.',
      systematic: '하나님의 신실하심과 불변하심, 죄의 심각성과 중보 기도, 언약 공동체의 순례자적 성화, 축복(아론의 축도)의 신학을 담는다.',
      historical: '교부들과 청교도들은 민수기의 광야 여정을 천국 본향을 향해 가는 교회의 순례길의 거울로 묵상했다.',
      practical: '광야 같은 현실의 불편함 앞에서 불평 대신 약속을 기억하는 믿음이 필요하다. 다음 세대를 신앙으로 세우고 중보하는 영적 책임을 일깨운다.'
    }
  }),
  makeBook({ id: 5, code: 'DEU', wldeh: 'deuteronomy', ko: '신명기', abbr: ['신', '신명'], en: 'Deuteronomy', testament: 'OT', category: '오경 (모세오경)', chapters: 34,
    author: '모세 (말미 죽음 기록은 후대 편집)', date: '주전 1406년경 (모압 평지)', recipients: '가나안 땅에 들어가 정착할 출애굽 2세대 이스라엘',
    theme: '마음과 뜻과 힘을 다한 하나님 사랑(쉐마)과 언약 갱신', keyVerse: '신명기 6:4-5',
    theology: {
      godWill: '새 땅의 풍요와 우상 앞에서 은혜를 잊지 말고, 여호와 한 분만을 마음 다해 사랑하며 생명의 길(순종)을 선택하라고 당부하신다.',
      context: '모세의 마지막 설교 세 편을 고대 근동 종주권 조약 형식으로 엮어, 가나안 토착 문화 속에서 언약 정체성을 지키도록 촉구한다.',
      biblical: '예수님께서 광야 시험을 이기실 때 세 번 모두 신명기를 인용하셨고, 가장 큰 계명으로 쉐마(6:5)를 선포하셨다.',
      systematic: '유일신 신앙(쉐마), 은혜에 뿌리둔 사랑의 율법, 언약의 복과 저주, 말씀 교육과 세대 전승의 신학을 세운다.',
      historical: '요시야 왕의 종교개혁을 촉발했고, 종교개혁가들은 말씀 중심의 언약 갱신 원리로 신명기를 높이 평가했다.',
      practical: '기억이 믿음이다. 가정과 공동체 안에서 말씀을 부지런히 가르치고, 고아·과부·나그네(이주민)를 환대하는 언약적 사랑을 실천해야 한다.'
    }
  }),

  // 역사서 (12)
  makeBook({ id: 6, code: 'JOS', wldeh: 'joshua', ko: '여호수아', abbr: ['수', '여호'], en: 'Joshua', testament: 'OT', category: '역사서', chapters: 24,
    author: '여호수아 (전통)', date: '주전 1400~1375년경', recipients: '가나안에 정착하며 세대교체를 맞는 이스라엘',
    theme: '하나님의 약속 성취, 담대한 순종, 나와 내 집의 섬김 결단', keyVerse: '여호수아 1:9',
    theology: {
      godWill: '하나님께서 약속하신 땅과 안식은 인간의 군사력이 아니라 말씀을 주야로 묵상하고 담대히 순종할 때 선물로 주어짐을 보이신다.',
      context: '가나안 도시국가들의 분열과 철기·성읍 문화가 자리하던 후기 청동기 말기, 하나님의 공의로운 심판과 기업 분배가 진행되던 시기다.',
      biblical: '여호수아(예슈아=구원자)가 백성을 안식으로 이끈 사역은 더 온전한 안식을 주시는 예수 그리스도(히 4장)를 예표한다.',
      systematic: '하나님의 신실하심(약속의 성취), 거룩한 전쟁의 구속사적 의미, 언약 갱신과 순종의 응답을 다룬다.',
      historical: '기독교 영성사는 가나안 입성을 단순한 정복이 아닌 죄와 옛 자아를 이기는 영적 싸움으로 해석해 왔다.',
      practical: '두려움을 이기는 힘은 자기 확신이 아니라 "내가 너와 함께하느니라"는 임재의 약속이다. 가정과 삶의 터전에서 누구를 섬길지 날마다 결단한다.'
    }
  }),
  makeBook({ id: 7, code: 'JDG', wldeh: 'judges', ko: '사사기', abbr: ['삿', '사사'], en: 'Judges', testament: 'OT', category: '역사서', chapters: 21,
    author: '사무엘 (전통적 견해)', date: '주전 1040~1000년경', recipients: '왕정 초기의 이스라엘 공동체',
    theme: '인간의 반복되는 배교와 연약한 사사를 통한 하나님의 끈질긴 구원', keyVerse: '사사기 21:25',
    theology: {
      godWill: '왕이 없어 각기 자기 소견에 옳은 대로 행하는 인간의 영적 타락을 폭로하시고, 오직 참된 왕이신 하나님만이 진정한 구원자이심을 깨우치신다.',
      context: '중앙 통치력이 없던 철기 초기, 가나안 바알·아세라 신앙과 동화되며 도덕·신앙적 암흑기를 겪던 시대다.',
      biblical: '배교→압제→부르짖음→구원의 순환은 완전하고 영원한 왕 겸 구원자 예수 그리스도의 필요성을 절실히 가리킨다.',
      systematic: '인간의 전적 부패와 배교의 경향성, 하나님의 오래 참으심과 긍휼, 성령의 능력으로 일하시는 은혜를 증언한다.',
      historical: '종교개혁 이후 교회는 사사기를 영적 타협이 가져오는 공동체 붕괴의 경고이자 참된 말씀 왕권 회복의 거울로 읽었다.',
      practical: '세상 문화의 "자기 소견"을 성경의 절대 기준으로 점검해야 한다. 넘어져도 다시 회개하며 부르짖을 때 건지시는 주님의 긍휼을 의지한다.'
    }
  }),
  makeBook({ id: 8, code: 'RUT', wldeh: 'ruth', ko: '룻기', abbr: ['룻'], en: 'Ruth', testament: 'OT', category: '역사서', chapters: 4,
    author: '미상 (전통적으로 사무엘)', date: '주전 1010년경 이후 (사사 시대 배경)', recipients: '이스라엘 공동체와 이방인 신앙인들',
    theme: '어두운 시대에 빛나는 헤세드(인애), 기업 무를 자(고엘), 이방인의 구원', keyVerse: '룻기 1:16',
    theology: {
      godWill: '가장 어두운 사사 시대에도 평범한 이방 여인의 헌신과 보아스의 인애를 통해 다윗 왕조와 메시아의 계보를 준비하시는 섭리를 드러내신다.',
      context: '기근과 배교의 사사 시대에 남편을 잃고 고향을 떠나온 모압 과부 룻이 율법의 약자 보호(이삭줍기·고엘 제도) 속에서 살아난 이야기다.',
      biblical: '룻은 마태복음 1장 5절 예수 그리스도의 족보에 올라 이방인 구원의 보편성과 다윗 언약의 징검다리가 된다.',
      systematic: '하나님의 숨겨진 섭리, 헤세드(언약적 인애), 대속자(고엘) 기독론, 혈통을 초월하는 보편적 구원 교리를 보여준다.',
      historical: '초대 교부들과 현대 선교신학은 룻기를 다문화·이주민 환대와 복음의 포용성을 보여주는 대표적 본문으로 높이 평가한다.',
      practical: '오늘 한국 땅의 이주민과 나그네(우즈벡·이란·스리랑카 이웃들)를 환대하는 일이 곧 하나님의 구속사에 참여하는 거룩한 사명이다.'
    }
  }),
  makeBook({ id: 9, code: '1SA', wldeh: '1-samuel', ko: '사무엘상', abbr: ['삼상'], en: '1 Samuel', testament: 'OT', category: '역사서', chapters: 31,
    author: '사무엘, 나단, 갓 등 (편집 전승)', date: '주전 930년경 이후', recipients: '분열 왕국 전후의 이스라엘 백성',
    theme: '사사 시대에서 왕정으로의 전환, 외모가 아니라 중심을 보시는 하나님', keyVerse: '사무엘상 16:7',
    theology: {
      godWill: '인간이 세운 겉모습의 왕(사울)이 아닌, 하나님의 마음에 합하고 말씀을 경청하는 종(다윗)을 세우시며 참된 왕권이 여호와께 있음을 밝히신다.',
      context: '블레셋의 군사 위협 속에 이스라엘 지파들이 "열방과 같은 왕"을 요구하며 신정 체제에서 인간 왕정으로 넘어가던 격변기다.',
      biblical: '다윗의 고난받는 기름부음 받은 자(메시아)의 길은 장차 고난을 통해 영원한 왕위에 오르실 예수 그리스도를 선취한다.',
      systematic: '신적 주권과 인간 자유, 기도의 능력(한나), 순종이 제사보다 낫다는 예배의 본질, 성령의 임재와 떠남을 교훈한다.',
      historical: '루터와 칼빈은 사무엘상을 통해 세속 권력 앞에서도 하나님의 말씀의 주권이 우선됨을 설교했다.',
      practical: '성공과 외모의 기준이 아닌 겸손과 순종의 중심으로 살게 한다. 한나의 기도처럼 절망의 자리에서 하나님께 온전히 맡기는 영성을 배운다.'
    }
  }),
  makeBook({ id: 10, code: '2SA', wldeh: '2-samuel', ko: '사무엘하', abbr: ['삼하'], en: '2 Samuel', testament: 'OT', category: '역사서', chapters: 24,
    author: '나단, 갓 등의 기록 편집', date: '주전 930년경 이후', recipients: '다윗 언약을 기억해야 할 이스라엘',
    theme: '다윗 언약(영원한 왕위 약속), 인간의 범죄와 회개, 하나님의 은혜', keyVerse: '사무엘하 7:16',
    theology: {
      godWill: '영원한 나라의 약속은 다윗의 완전함이 아니라 하나님의 전적 은혜로 세워지며, 죄를 지은 왕조차 회개할 때 용서하시는 자비를 보이신다.',
      context: '예루살렘을 수도로 삼고 언약궤를 안치하며 통일 왕국의 전성기를 이루었으나, 내부 죄악과 가정의 비극이 찾아온 시기다.',
      biblical: '사무엘하 7장의 다윗 언약은 마태복음 1장 1절 "다윗의 자손 예수 그리스도"로 직결되는 신구약의 핵심 기둥이다.',
      systematic: '다윗 언약(메시아 계보), 죄의 파괴력과 공의로운 징계, 진실한 회개와 사죄의 은혜를 정밀하게 가르친다.',
      historical: '아우구스티누스의 『신국론』 등 기독교 정치신학은 다윗의 공의와 연약함을 통해 하나님 나라의 영원성과 지상 권력의 한계를 성찰했다.',
      practical: '가장 높아졌을 때가 영적으로 가장 위험한 순간이다. 죄를 감추기보다 나단의 책망 앞에서 즉시 무릎 꿇는 정직한 회개가 은혜의 통로다.'
    }
  }),
  makeBook({ id: 11, code: '1KI', wldeh: '1-kings', ko: '열왕기상', abbr: ['왕상'], en: '1 Kings', testament: 'OT', category: '역사서', chapters: 22,
    author: '미상 (전통적으로 예레미야)', date: '주전 560~550년경 (바벨론 포로기)', recipients: '포로지에서 국가 멸망의 이유를 묻는 유다 백성',
    theme: '솔로몬의 성전과 타락, 왕국의 분열, 말씀 선지자 엘리야의 대결', keyVerse: '열왕기상 18:21',
    theology: {
      godWill: '왕국의 흥망은 정치·경제력이 아니라 오직 하나님께 대한 충성과 우상숭배 여부에 달려 있음을 역사의 심판주로 증언하신다.',
      context: '통일 왕국의 화려한 성전 건축과 번영 이후 남유다·북이스라엘로 갈라지고, 바알 종교가 침투하던 영적 위기의 시대다.',
      biblical: '성전 봉헌 기도(8장)는 참 성전이신 그리스도(요 2:21)를, 엘리야의 사역은 세례 요한과 변형산의 증언을 준비한다.',
      systematic: '신정적 역사관, 성전 신학과 하나님의 초월성, 우상숭배의 죄와 선지자의 말씀 권위, 남은 자 신학을 보여준다.',
      historical: '교회는 열왕기상을 통해 국가·교회의 권력이 복음에서 떠날 때 쇠락한다는 역사적 교훈을 지속적으로 되새겼다.',
      practical: '지혜와 물질적 축복 자체가 하나님을 대신할 수 없다. 갈멜산의 엘리야처럼 타협하는 시대 속에서 누구를 하나님으로 모실지 분명히 서야 한다.'
    }
  }),
  makeBook({ id: 12, code: '2KI', wldeh: '2-kings', ko: '열왕기하', abbr: ['왕하'], en: '2 Kings', testament: 'OT', category: '역사서', chapters: 25,
    author: '미상 (전통적으로 예레미야)', date: '주전 560~550년경', recipients: '바벨론 포로기의 이스라엘·유다 백성',
    theme: '이스라엘과 유다의 멸망, 심판 속에서도 꺼지지 않는 다윗의 등불', keyVerse: '열왕기하 22:13',
    theology: {
      godWill: '오랜 경고에도 돌이키지 않는 죄는 반드시 심판하시되, 포로 속에서도 다윗의 자손을 보존하시어 구원의 희망을 끊지 않으신다.',
      context: '앗수르와 바벨론의 거대한 제국적 패권 속에서 북이스라엘(BC 722)과 남유다(BC 586)가 차례로 멸망하고 예루살렘 성전이 무너진 비극의 시대다.',
      biblical: '엘리사의 치유와 부활 기적, 히스기야·요시야의 개혁, 마지막 여호야긴의 석방은 오실 메시아와 새 언약의 희망의 불씨다.',
      systematic: '하나님의 공의로운 역사 심판, 말씀의 재발견과 회개 개혁, 언약의 지속성과 소망의 종말론을 증언한다.',
      historical: '종교개혁자들은 요시야 왕의 율법책 재발견을 "성경으로 돌아가라(Sola Scriptura)"는 교회 개혁의 모델로 삼았다.',
      practical: '위기의 시대에 진정한 돌파구는 말씀으로 돌아가는 개혁이다. 겉보기에 모든 것이 무너진 것처럼 보여도 하나님의 언약의 등불은 결코 꺼지지 않는다.'
    }
  }),
  makeBook({ id: 13, code: '1CH', wldeh: '1-chronicles', ko: '역대상', abbr: ['대상'], en: '1 Chronicles', testament: 'OT', category: '역사서', chapters: 29,
    author: '에스라 (전통적 견해)', date: '주전 450~400년경 (포로 귀환 후)', recipients: '무너진 나라를 재건하는 포로 귀환 공동체',
    theme: '창조부터 이어진 언약의 계보, 다윗을 통한 성전 예배의 재정비', keyVerse: '역대상 29:11',
    theology: {
      godWill: '초라한 귀환 공동체에게 "너희는 잊힌 백성이 아니라 아담부터 이어진 언약의 정통 후손이며 예배자"라는 정체성을 회복시키신다.',
      context: '페르시아 제국의 속주로 돌아온 유다 공동체가 예루살렘 성전은 재건했으나 정치적 독립과 영적 활력을 잃어 가던 시대다.',
      biblical: '9장에 걸친 족보는 하나님의 구속사가 한 사람도 잃지 않고 다윗 언약과 예수 그리스도의 계보로 흘러감을 선포한다.',
      systematic: '예배 중심의 공동체 신학, 하나님의 주권과 찬양(영광송), 다윗 언약의 지속성을 강조한다.',
      historical: '역대상의 예배와 찬양의 규범은 유대 회당과 초대 교회 예전 음악·찬양 전통에 지대한 영향을 끼쳤다.',
      practical: '역사의 주인공은 제국이 아니라 하나님을 예배하는 사람이다. 작은 일상과 직분 속에서도 찬양과 감사의 예배를 최우선에 두게 한다.'
    }
  }),
  makeBook({ id: 14, code: '2CH', wldeh: '2-chronicles', ko: '역대하', abbr: ['대하'], en: '2 Chronicles', testament: 'OT', category: '역사서', chapters: 36,
    author: '에스라 (전통적 견해)', date: '주전 450~400년경', recipients: '성전 재건 이후의 귀환 공동체',
    theme: '하나님을 찾는 회개와 기도, 성전 중심의 부흥과 고레스 칙령의 소망', keyVerse: '역대하 7:14',
    theology: {
      godWill: '내 이름으로 일컫는 백성이 악한 길에서 떠나 스스로 낮추고 기도하며 내 얼굴을 찾으면, 하늘에서 듣고 죄를 사하며 땅을 고치리라는 약속이다.',
      context: '북이스라엘보다는 다윗 왕조와 예루살렘 성전을 중심으로 신앙적 부흥과 타락의 교훈을 되새기던 포로 후기 공동체다.',
      biblical: '고레스의 귀환 명령으로 끝나는 결말은 참된 성전 회복과 영원한 귀환을 이루시는 예수 그리스도로 열린다.',
      systematic: '회개와 부흥의 신학, 하나님을 의지하는 기도의 승리(여호사밧·히스기야), 언약의 회복을 가르친다.',
      historical: '교회사 속 수많은 부흥 운동(대각성 운동 등)이 역대하 7장 14절을 회개와 기도 운동의 표어로 삼았다.',
      practical: '문제 앞에서 인간의 수단보다 먼저 무릎 꿇고 하나님의 얼굴을 찾을 때 공동체와 나라가 새롭게 고쳐진다.'
    }
  }),
  makeBook({ id: 15, code: 'EZR', wldeh: 'ezra', ko: '에스라', abbr: ['스', '에스'], en: 'Ezra', testament: 'OT', category: '역사서', chapters: 10,
    author: '에스라 (전통)', date: '주전 440년경', recipients: '포로에서 귀환해 성전과 신앙을 재건하는 공동체',
    theme: '성전 재건과 율법 말씀에 기초한 공동체의 영적 재건', keyVerse: '에스라 7:10',
    theology: {
      godWill: '이방 왕(고레스)의 마음까지 감동시키시어 언약을 이루시는 주권자이심을 알리시고, 건물 재건을 넘어 말씀 연구·준행·교육으로 거룩을 회복시키신다.',
      context: '주전 538년 1차 귀환(스룹바벨 성전 재건)과 주전 458년 2차 귀환(에스라의 율법 개혁)이라는 격동의 재건기다.',
      biblical: '하나님의 선한 손길 아래 이루어진 귀환과 성전 회복은 그리스도를 통한 죄에서의 해방과 교회 건축을 예표한다.',
      systematic: '역사 섭리(이방 권력도 쓰시는 주권), 말씀의 권위와 연구·실천·전수의 순환, 공동체의 거룩한 구별을 다룬다.',
      historical: '에스라의 성경 연구와 회당 말씀 교육 전통은 훗날 종교개혁의 강해 설교 전통으로 이어졌다.',
      practical: '외적 프로그램보다 먼저 내적 말씀의 터를 닦아야 한다. 연구하고, 먼저 행하고, 남에게 가르치는 건강한 신앙인의 자세를 제시한다.'
    }
  }),
  makeBook({ id: 16, code: 'NEH', wldeh: 'nehemiah', ko: '느헤미야', abbr: ['느', '느헤'], en: 'Nehemiah', testament: 'OT', category: '역사서', chapters: 13,
    author: '느헤미야 (회고록 기반)', date: '주전 430년경', recipients: '예루살렘 성벽과 사회 공동체를 재건하는 백성',
    theme: '눈물의 기도와 실천적 리더십을 통한 성벽 재건과 말씀 부흥', keyVerse: '느헤미야 8:10',
    theology: {
      godWill: '무너진 예루살렘을 보고 울며 기도한 한 사람을 통해 공동체의 보호벽(성벽)과 정의, 그리고 여호와를 기뻐하는 말씀 부흥을 일으키신다.',
      context: '성전은 세워졌으나 성벽이 무너져 치욕과 외적 위협, 내부 경제 불의에 시달리던 페르시아 시기 유다 공동체다.',
      biblical: '수문 앞 광장의 율법 낭독과 부흥(8장)은 성령 안에서 말씀으로 새롭게 태어나는 교회의 모습을 미리 비춘다.',
      systematic: '기도와 행함의 결합(한 손에 연장, 한 손에 병기), 공동체의 경제적 정의와 사회 윤리, 말씀이 주는 기쁨을 강조한다.',
      historical: '기독교 리더십과 사회 개혁 운동에서 느헤미야는 영성과 전문성, 정의와 기도의 통합적 모범으로 존중받는다.',
      practical: '시대의 무너진 곳을 보고 함께 아파하는 마음이 사명의 시작이다. "여호와를 기뻐하는 것이 너희의 힘이니라"는 확신으로 일터에서 사명을 감당한다.'
    }
  }),
  makeBook({ id: 17, code: 'EST', wldeh: 'esther', ko: '에스더', abbr: ['에', '에스더'], en: 'Esther', testament: 'OT', category: '역사서', chapters: 10,
    author: '미상 (페르시아 궁정 정통 유대인)', date: '주전 460~400년경', recipients: '제국 디아스포라 속에서 정체성과 생존을 고민하는 유대인',
    theme: '하나님의 이름이 명시되지 않아도 역사의 배후에서 일하시는 섭리', keyVerse: '에스더 4:14',
    theology: {
      godWill: '겉보기에 하나님이 침묵하시는 것 같은 이방 땅의 위기 속에서도, 보이지 않는 손길로 자기 백성을 반드시 보존하시며 적절한 때를 위해 우리를 부르신다.',
      context: '페르시아 제국(오늘의 이란 땅) 아하수에로 왕 시절, 하만의 음모로 유대 민족 전체가 말살 위기에 놓였던 디아스포라 시대다.',
      biblical: '멸절의 위기에서 구원받은 부림절은 악의 권세를 뒤집고 생명을 구원하신 십자가와 부활의 반전을 상기시킨다.',
      systematic: '하나님의 섭리(숨어 계신 하나님 Deus absconditus의 신실한 통치), 소명 의식과 희생적 결단을 깊이 증언한다.',
      historical: '칼빈 등 개혁자들은 하나님 이름이 한 번도 나오지 않는 에스더에서 도리어 가장 치밀하고 강렬한 섭리의 손길을 읽어냈다.',
      practical: '오늘 내가 이 자리(직장·가정·이웃·이란과 다문화 현장)에 있는 것은 "이 때를 위함이 아닌지" 묻게 한다. 믿음의 침묵을 깨고 공동체를 위해 결단한다.'
    }
  }),

  // 시가서 (5)
  makeBook({ id: 18, code: 'JOB', wldeh: 'job', ko: '욥기', abbr: ['욥'], en: 'Job', testament: 'OT', category: '시가서', chapters: 42,
    author: '미상', date: '족장 시대 배경 / 기록 시기 다양', recipients: '까닭 없는 고난 앞에서 하나님의 정의를 묻는 모든 성도',
    theme: '인과응보의 도식을 넘어선 고난의 신비, 창조주 하나님의 초월과 은혜', keyVerse: '욥기 19:25',
    theology: {
      godWill: '고난을 단순한 죄의 대가로 재단하는 인간의 얕은 신학을 깨뜨리시고, 귀로만 듣던 하나님을 고난 속에서 눈으로 뵈옵는 인격적 만남으로 이끄신다.',
      context: '고대 근동의 지혜 문학이 보편적으로 "선하면 복, 악하면 화"의 응보 사상을 강조하던 때, 의인의 무고한 고난을 정직하게 직면한 책이다.',
      biblical: '나의 대속자(고엘)가 살아 계시며 끝내 땅 위에 서실 것이라는 욥의 고백(19:25)은 십자가의 의인 예수 그리스도와 부활 소망으로 응답된다.',
      systematic: '신정론(고난과 악의 문제), 하나님의 절대 주권과 지혜, 참된 믿음의 순수성(보상 없는 경외), 탄원 신학을 탐구한다.',
      historical: '그레고리우스, 칼빈, 키르케고르, 현대 신학자들까지 욥기는 실존적 고통과 신앙의 정직함을 다루는 최고의 영적 대화록이다.',
      practical: '고통받는 이웃 앞에서 섣부른 교리적 판단이나 정죄를 멈추고 함께 울어야 한다. 이해할 수 없는 날에도 "내 구속자가 살아 계시다"며 주를 붙든다.'
    }
  }),
  makeBook({ id: 19, code: 'PSA', wldeh: 'psalms', ko: '시편', abbr: ['시', '시편'], en: 'Psalms', testament: 'OT', category: '시가서', chapters: 150,
    author: '다윗, 아삽, 고라 자손, 모세, 솔로몬 등', date: '주전 1440~430년경 (1천 년에 걸친 수집)', recipients: '성전과 가정에서 기도하고 찬양하는 모든 시대의 백성',
    theme: '인간의 모든 감정(탄원·회개·감사·찬양)으로 하나님께 나아가는 기도의 학교', keyVerse: '시편 23:1',
    theology: {
      godWill: '성도에게 꾸민 말이 아니라 정직한 눈물과 탄식, 환호와 찬송을 모두 하나님께 쏟아놓으며 말씀을 주야로 묵상하고 참된 복을 누리라고 초대하신다.',
      context: '이스라엘의 개인적 위기(전쟁·질병·배신)와 공동체 예배(순례·포로·귀환) 속에서 불려진 5권의 찬송·기도 시집이다.',
      biblical: '복음서와 서신서가 가장 많이 인용하는 구약 책이며, 왕권시·고난시(22편·110편)는 그리스도의 십자가와 부활, 승천을 직접 노래한다.',
      systematic: '시편은 "구약의 작은 성경"(루터)으로 신론·인간론·그리스도론·언약론·종말론과 영성·기도 신학이 살아 숨 쉰다.',
      historical: '아타나시우스, 아우구스티누스, 본회퍼(『시편, 성경의 기도서』)까지 교회의 매일 예전과 묵상의 중심 축이었다.',
      practical: '슬플 때도 분노할 때도 기쁠 때도 시편의 언어로 기도하면 내 감정이 하나님의 언약 안으로 정화된다. 하나님이 나의 목자이심을 고백하며 쉰다.'
    }
  }),
  makeBook({ id: 20, code: 'PRO', wldeh: 'proverbs', ko: '잠언', abbr: ['잠', '잠언'], en: 'Proverbs', testament: 'OT', category: '시가서', chapters: 31,
    author: '솔로몬, 아굴, 르무엘 등', date: '주전 970~700년경', recipients: '지혜로운 삶을 배우려는 젊은이와 모든 성도',
    theme: '여호와를 경외하는 것이 지식과 지혜의 근본', keyVerse: '잠언 1:7',
    theology: {
      godWill: '거룩한 신앙은 추상적 관념이 아니라 말의 절제, 정직한 경제 활동, 가정의 성실, 약자 배려 같은 일상의 지혜로 열매 맺어야 함을 가르치신다.',
      context: '고대 근동 궁정과 가정의 지혜 교육 전통 속에서, 이스라엘만의 고유한 토대인 "여호와 경외" 위에 삶의 기술을 세웠다.',
      biblical: '8장의 인격화된 지혜는 신약에서 하나님의 지혜 자체이신 예수 그리스도(고전 1:24, 골 2:3) 안에서 충만히 드러난다.',
      systematic: '일반 계시와 특별 계시의 조화, 경외와 겸손의 인간학, 기독교 일상 윤리와 창조 질서의 신학을 담는다.',
      historical: '종교개혁의 직업 소명설과 경건주의의 일상 성화 훈련은 잠언의 현실적 윤리 정신을 깊이 계승했다.',
      practical: '오늘 하루의 말 한마디, 돈 쓰는 태도, 분노 다루기, 친구 선택이 곧 나의 영성을 보여준다. 내 명철을 의지하지 않고 범사에 주를 인정한다.'
    }
  }),
  makeBook({ id: 21, code: 'ECC', wldeh: 'ecclesiastes', ko: '전도서', abbr: ['전', '전도'], en: 'Ecclesiastes', testament: 'OT', category: '시가서', chapters: 12,
    author: '코헬렛 (전통적으로 솔로몬)', date: '주전 935년경 (또는 후대 편집)', recipients: '성공·쾌락·지식 속에서도 허무를 느끼는 인생들',
    theme: '해 아래 모든 수고의 헛됨(헤벨)과 창조주를 기억하는 참된 기쁨', keyVerse: '전도서 12:13',
    theology: {
      godWill: '영원하신 하나님 없는 성공과 소유는 안개(헤벨)처럼 사라짐을 깨닫게 하시고, 유한함을 겸손히 인정하며 오늘 주신 선물과 경외 속에 살게 하신다.',
      context: '풍요와 지적 탐구가 극에 달했으나 물질만능과 허무주의에 빠지기 쉬웠던 도시적·국제적 지혜 문화의 배경이다.',
      biblical: '죽음과 헛됨을 넘어서는 영원한 의미는 부활하셔서 죽음을 이기시고 수고에 의미를 부여하시는 그리스도(고전 15:58) 안에서 완성된다.',
      systematic: '유한한 인간학(Memento Mori)과 하나님을 기억함(Memento Domini), 시간의 신학(카엘로스), 종말론적 심판 교리를 조명한다.',
      historical: '파스칼, 키르케고르 등 기독교 사상가들은 전도서를 세속적 자기만족을 깨뜨리는 가장 정직한 실존의 책으로 읽었다.',
      practical: '죽는다는 것과 하나님을 기억하라. 모든 것을 통제하려는 교만을 내려놓고, 오늘 하루 사랑하는 이들과 먹고 마시며 맡겨진 일을 감사히 감당한다.'
    }
  }),
  makeBook({ id: 22, code: 'SNG', wldeh: 'song-of-solomon', ko: '아가', abbr: ['아', '아가'], en: 'Song of Songs', testament: 'OT', category: '시가서', chapters: 8,
    author: '솔로몬 (전통)', date: '주전 960년경', recipients: '사랑의 선물을 누리는 부부와 하나님의 신부 된 공동체',
    theme: '하나님이 창조하신 남녀 사랑의 아름다움과 언약적 사랑의 노래', keyVerse: '아가 8:6',
    theology: {
      godWill: '몸과 마음의 순결하고 기쁜 사랑이 하나님의 선한 창조 선물임을 노래하게 하시고, 더 깊이 우리를 향하신 주님의 신실한 신랑적 사랑을 비추신다.',
      context: '사랑을 왜곡하거나 방종으로 소비하던 주변 문화와 달리, 신실하고 상호적인 언약적 사랑의 기쁨을 격조 높게 노래한 서정시집이다.',
      biblical: '구약의 하나님과 이스라엘, 신약의 신랑 그리스도와 신부 된 교회(엡 5장, 계 19장)의 사랑 언어로 확장되어 울려 퍼진다.',
      systematic: '선한 창조의 몸 신학, 혼인과 가정의 거룩함, 하나님과 성도의 신비적 연합과 사랑의 영성을 보여준다.',
      historical: '베르나르두스 등 중세 영성가들부터 개신교 주석가들까지 아가를 그리스도를 향한 깊은 사랑과 갈망의 고백으로 묵상했다.',
      practical: '기계적이고 냉정한 신앙이 아니라, 주님께 깊이 사랑받고 주님을 뜨겁게 사랑하는 인격적 기쁨을 회복한다. 가정과 관계 속에서 신실함을 지킨다.'
    }
  }),

  // 대선지서 (5)
  makeBook({ id: 23, code: 'ISA', wldeh: 'isaiah', ko: '이사야', abbr: ['사', '이사'], en: 'Isaiah', testament: 'OT', category: '대선지서', chapters: 66,
    author: '아모스의 아들 이사야', date: '주전 740~680년경 (남유다)', recipients: '앗수르 위협과 영적 타락, 그리고 다가올 포로기를 앞둔 유다와 열방',
    theme: '이스라엘의 거룩하신 이의 심판과 고난받는 종을 통한 새 창조의 구원', keyVerse: '이사야 53:5',
    theology: {
      godWill: '인간의 불의와 정치적 의존을 심판하시되, 반드시 남은 자와 고난받는 메시아(임마누엘·종)를 통해 열방을 구원하고 새 하늘과 새 땅을 여시려는 뜻이다.',
      context: '북이스라엘 멸망(BC 722)과 앗수르의 침공이라는 거대한 국제 위기 속에서, 유다 왕들이 하나님 대신 강대국(애굽 등)을 의지하던 시기다.',
      biblical: '"제5복음서"라 불릴 만큼 처녀 잉태(7:14), 평강의 왕(9:6), 이새의 싹(11장), 고난받는 종(53장), 새 하늘과 새 땅(65-66장)이 신약 전체를 관통한다.',
      systematic: '하나님의 거룩하심과 삼위일체적 영광(6장), 대속적 그리스도론(53장), 보편적 선교와 열방의 구원, 우주적 종말론을 집대성한다.',
      historical: '초대 교회의 복음 전도와 종교개혁의 이신칭의·대속 이해에서 이사야 53장은 언제나 중심 성경 본문이었다.',
      practical: '강대국이나 세속적 안전장치가 아니라 거룩하신 하나님 한 분만 의지하게 한다. 상처 입은 치유자 되신 주님을 본받아 열방과 소외된 이웃에게 평화의 복음을 전한다.'
    }
  }),
  makeBook({ id: 24, code: 'JER', wldeh: 'jeremiah', ko: '예레미야', abbr: ['렘', '예레'], en: 'Jeremiah', testament: 'OT', category: '대선지서', chapters: 52,
    author: '힐기야의 아들 예레미야 (서기관 바룩 기록)', date: '주전 627~580년경', recipients: '멸망을 앞둔 유다와 바벨론 포로 초기 공동체',
    theme: '눈물의 선지자를 통한 심판 경고와 마음에 새기는 새 언약의 소망', keyVerse: '예레미야 31:31-33',
    theology: {
      godWill: '형식적 성전 의식에 안주하며 불의를 행하는 백성을 아픈 눈물로 책망하시되, 돌판이 아닌 마음에 새기는 새 언약으로 영구히 회복하시겠다고 약속하신다.',
      context: '요시야 개혁의 실패 이후 바벨론의 침공과 주전 586년 예루살렘 함락이라는 민족 최대의 파국을 목격한 시대다.',
      biblical: '예레미야 31장의 "새 언약"은 예수님께서 최후의 만찬에서 잔을 드시며 선포하신 새 언약(눅 22:20, 히 8장)의 직접적 뿌리다.',
      systematic: '인간 마음의 부패(17:9), 성령으로 내면화되는 새 언약, 참된 예언과 거짓 평안의 분별, 고난받는 사명자의 영성을 다룬다.',
      historical: '위기의 시대를 통과하는 교회마다 예레미야의 "바벨론의 평안을 구하라"(29:7)는 말씀으로 세상 속 책임적 삶을 배웠다.',
      practical: '거짓 위로와 형식적 신앙을 경계하고 진실한 회개의 자리로 서야 한다. 우리가 살아가는 도시와 다문화 사회의 평안을 위해 기도하고 섬긴다.'
    }
  }),
  makeBook({ id: 25, code: 'LAM', wldeh: 'lamentations', ko: '예레미야 애가', abbr: ['애', '애가'], en: 'Lamentations', testament: 'OT', category: '대선지서', chapters: 5,
    author: '예레미야 (전통)', date: '주전 586년 직후', recipients: '무너진 예루살렘 폐허 위의 생존자와 포로들',
    theme: '폐허 한가운데의 정직한 애곡과 아침마다 새로운 하나님의 성실하심', keyVerse: '예레미야 애가 3:22-23',
    theology: {
      godWill: '고통을 억누르거나 부인하지 말고 정직하게 애통하며, 절망의 가장 깊은 바닥에서도 끊이지 않는 하나님의 인자와 긍휼을 붙들라고 부르신다.',
      context: '예루살렘 성전 파괴, 기근, 포로 이주라는 전대미문의 트라우마 속에서 쓰인 5편의 알파벳 답관체 애도시다.',
      biblical: '폐허를 대신 우시는 예레미야의 눈물은 예루살렘을 보며 우신 예수님(눅 19:41)과 죄인의 슬픔을 지신 십자가 사랑으로 이어진다.',
      systematic: '애통의 신학, 공의로운 심판과 측량할 수 없는 긍휼의 긴장, 소망의 인내를 가르친다.',
      historical: '전쟁, 재난, 박해를 겪은 모든 시대의 교회가 애가를 통해 집단적 슬픔을 하나님 앞에 정화하며 희망을 다시 길어 올렸다.',
      practical: '상처 입은 이들에게 가벼운 격려보다 정직한 공감의 눈물이 먼저다. 가장 어두운 아침에도 "주의 성실하심이 크시도소이다"라고 고백한다.'
    }
  }),
  makeBook({ id: 26, code: 'EZK', wldeh: 'ezekiel', ko: '에스겔', abbr: ['겔', '에스겔'], en: 'Ezekiel', testament: 'OT', category: '대선지서', chapters: 48,
    author: '부시의 아들 제사장 에스겔', date: '주전 593~571년경 (바벨론 그발 강가)', recipients: '바벨론 포로로 끌려간 유다 공동체',
    theme: '떠나는 영광과 돌아오는 영광, 마른 뼈에 부어지는 생기와 새 마음', keyVerse: '에스겔 36:26',
    theology: {
      godWill: '예루살렘이 무너져도 하나님의 영광은 그발 강가 포로지까지 함께 계시며, 굳은 마음을 제하고 새 영을 부어 죽은 공동체를 살리시려는 뜻이다.',
      context: '바벨론 제국 중심지 그발 강가에서 고국과 성전을 잃고 "하나님이 바벨론 신에게 패했다"는 절망에 빠진 포로들의 현실이다.',
      biblical: '마른 뼈 환상(37장), 새 성전에서 흐르는 생명수(47장)는 성령 강림(오순절)과 요한계시록 22장의 새 예루살렘 강으로 직결된다.',
      systematic: '성령론(새 영과 중생), 하나님의 초월적 영광과 임재, 개인적 회개와 파수꾼의 책임, 회복적 종말론을 보여준다.',
      historical: '에스겔의 성령과 생수의 환상은 개신교 부흥 신학과 성령의 갱신 이해의 깊은 우물이 되었다.',
      practical: '삶이 마른 뼈처럼 메말라 보일 때 해결책은 오직 성령의 생기다. 가정과 교회를 향해 복음의 생명수가 흘러가는 통로가 된다.'
    }
  }),
  makeBook({ id: 27, code: 'DAN', wldeh: 'daniel', ko: '다니엘', abbr: ['단', '다니'], en: 'Daniel', testament: 'OT', category: '대선지서', chapters: 12,
    author: '다니엘', date: '주전 605~530년경 (바벨론·페르시아)', recipients: '이방 제국 권력 아래서 믿음의 순결을 지켜야 하는 백성',
    theme: '지극히 높으신 하나님의 영원한 나라와 흔들리지 않는 믿음의 절개', keyVerse: '다니엘 7:13-14',
    theology: {
      godWill: '세상 제국들은 잠시 일어나다 사라지지만 영원히 망하지 않을 하나님 나라가 세워짐을 알리시고, 그리 아니하실지라도 타협하지 않는 신실한 증인을 찾으신다.',
      context: '바벨론과 메대-페르시아 제국 한가운데서 신앙적 동화 압력과 우상숭배 강요가 거세던 포로기·묵시적 위기 시대다.',
      biblical: '구름을 타고 오시는 "인자 같은 이"(7:13)는 예수님께서 자신을 가리켜 가장 자주 쓰신 메시아 칭호("인자")의 근원이다.',
      systematic: '하나님 나라의 종말론적 승리, 인자 기독론, 역사 주권, 순교적 신앙과 부활 소망(12:2)을 선명히 계시한다.',
      historical: '로마 제국의 박해 아래 있던 초대 교회와 오늘날 박해 지역의 교회(이란 등)에 가장 큰 용기를 준 성경이다.',
      practical: '세속 문화의 한가운데 살되 뜻을 정하여 더럽히지 않는 거룩한 구별이 필요하다. 하루 세 번 예루살렘을 향한 기도처럼 일상의 영적 리듬을 지킨다.'
    }
  }),

  // 소선지서 (12)
  makeBook({ id: 28, code: 'HOS', wldeh: 'hosea', ko: '호세아', abbr: ['호', '호세'], en: 'Hosea', testament: 'OT', category: '소선지서', chapters: 14,
    author: '브에리의 아들 호세아', date: '주전 755~715년경 (북이스라엘)', recipients: '물질적 번영 속에 바알과 영적 간음을 행하던 북이스라엘',
    theme: '인간을 포기하지 않으시는 하나님의 가슴 찢어지는 언약적 사랑(헤세드)', keyVerse: '호세아 6:6',
    theology: {
      godWill: '나는 인애(헤세드)를 원하고 제사를 원치 않으며, 번제보다 하나님 아는 것을 원한다. 배신한 백성을 값 주고 다시 사서 품으시는 사랑의 하나님이시다.',
      context: '여로보암 2세의 경제적 호황 뒤편에서 사회적 약자가 착취당하고 종교가 혼합주의로 변질되었던 북이스라엘 말기다.',
      biblical: '예수님께서 바리새인들을 향해 "긍휼을 원하고 제사를 원치 아니하노라"(마 9:13, 12:7)며 직접 인용하신 복음의 핵심이다.',
      systematic: '하나님의 인격적 사랑과 파토스(고통받는 사랑), 영적 간음으로서의 우상숭배, 지식과 순종의 신학을 조명한다.',
      historical: '현대 신학자 아브라함 헤셸과 김재진·개혁 신학계 모두가 호세아를 통해 하나님이 무감각한 철학적 절대자가 아님을 깊이 증언한다.',
      practical: '습관적인 종교 행위보다 하나님을 인격적으로 알고 사랑하는 것이 우선이다. 배신과 상처가 많은 관계 속에서도 주님의 끝없는 사랑을 닮아간다.'
    }
  }),
  makeBook({ id: 29, code: 'JOL', wldeh: 'joel', ko: '요엘', abbr: ['욜', '요엘'], en: 'Joel', testament: 'OT', category: '소선지서', chapters: 3,
    author: '브두엘의 아들 요엘', date: '주전 835년경 또는 포로 후기', recipients: '국가적 재난을 맞은 유다 백성',
    theme: '옷이 아닌 마음을 찢는 회개와 만민에게 부어지는 여호와의 영', keyVerse: '요엘 2:28',
    theology: {
      godWill: '재난 속에서 외적 형식이 아닌 마음을 찢고 돌아오게 하시며, 남종과 여종과 모든 육체에게 성령을 부어 회복의 새 날을 여시려는 뜻이다.',
      context: '전례 없는 메뚜기 재앙과 가뭄으로 성전 제사와 민생이 모두 멈춘 절박한 위기의 시기다.',
      biblical: '요엘 2장 28~32절은 오순절 성령 강림 날 베드로의 설교(행 2장) 핵심 본문으로 교회의 탄생을 해석해 주었다.',
      systematic: '여호와의 날(심판과 구원), 진정한 회개, 보편적 성령 부으심과 은사의 민주화를 선포한다.',
      historical: '오순절 이후 모든 교회 갱신 운동은 세대·성별·민족을 넘는 성령 부으심의 약속 위에 서 있다.',
      practical: '위기는 원망할 때가 아니라 마음을 찢어 하나님께 돌아올 때이다. 성령은 특정 엘리트가 아니라 모든 믿는 이(한국인과 외국인 이웃 모두)에게 부어진다.'
    }
  }),
  makeBook({ id: 30, code: 'AMO', wldeh: 'amos', ko: '아모스', abbr: ['암', '아모'], en: 'Amos', testament: 'OT', category: '소선지서', chapters: 9,
    author: '드고아의 목자 아모스', date: '주전 760~750년경', recipients: '사치와 불의에 빠진 북이스라엘 상류층',
    theme: '정의를 물 같이, 공의를 마르지 않는 강 같이 흐르게 하라', keyVerse: '아모스 5:24',
    theology: {
      godWill: '가난한 이를 짓밟고 바치는 화려한 예배를 기뻐하지 않으시며, 공의와 정의의 강이 흐르는 하나님 나라의 삶을 요구하신다.',
      context: '겉으로는 번영하고 제사도 성대했으나 재판이 매수되고 빈부 격차가 극심해진 북이스라엘의 영적 위선기다.',
      biblical: '무너진 다윗의 장막을 다시 세워 이방인까지 부르신다는 약속(9:11-12)은 예루살렘 공의회(행 15장)에서 이방 선교의 근거로 인용된다.',
      systematic: '하나님의 보편적 공의, 예배와 사회 윤리의 불가분성, 선민 특권의식 비판과 책임 윤리를 세운다.',
      historical: '기독교 사회 윤리와 정의 운동, 인권과 약자 보호 전통은 아모스의 사자후에서 깊은 영감을 받았다.',
      practical: '주일의 찬양과 평일의 경제·노동 윤리는 하나로 이어진다. 이주 노동자와 사회적 약자가 정당한 대우를 받도록 살피는 실천이 참 예배다.'
    }
  }),
  makeBook({ id: 31, code: 'OBA', wldeh: 'obadiah', ko: '오바댜', abbr: ['옵', '오바'], en: 'Obadiah', testament: 'OT', category: '소선지서', chapters: 1,
    author: '오바댜', date: '주전 586년경 이후', recipients: '형제 에돔의 배신으로 상처 입은 유다',
    theme: '교만한 자의 몰락과 약한 자를 품으시는 여호와의 나라', keyVerse: '오바댜 1:21',
    theology: {
      godWill: '바위 틈에 산다고 교만하며 형제의 환난을 비웃고 약탈하는 불의를 반드시 심판하시고, 최종적으로 나라가 여호와께 속할 것을 선언하신다.',
      context: '유다가 바벨론에 망할 때 형제 민족(에서 후손) 에돔이 방관하고 도망자를 넘기며 약탈한 사건 직후다.',
      biblical: '형제의 아픔에 무관심한 에돔에 대한 심판은 가장 작은 자에게 한 것이 내게 한 것이라는 예수님의 심판 비유(마 25장)와 통한다.',
      systematic: '교만의 죄와 신적 보응, 형제 사랑의 윤리, 종말론적 하나님 나라의 주권을 밝힌다.',
      historical: '구약에서 가장 짧은 1장이지만, 교회는 난민과 피해자를 외면하지 않는 윤리적 경고로 소중히 읽어 왔다.',
      practical: '남의 실패와 고통을 틈타 이익을 취하지 않고, 어려운 형제와 이웃을 보호하며 교만한 마음을 날마다 낮춘다.'
    }
  }),
  makeBook({ id: 32, code: 'JON', wldeh: 'jonah', ko: '요나', abbr: ['욘', '요나'], en: 'Jonah', testament: 'OT', category: '소선지서', chapters: 4,
    author: '아밋대의 아들 요나 (전통)', date: '주전 785~760년경', recipients: '민족적 선민의식에 갇혀 이방인 구원을 꺼리는 이스라엘',
    theme: '원수 니느웨까지 사랑하시고 용서하시는 하나님의 보편적 선교적 긍휼', keyVerse: '요나 4:11',
    theology: {
      godWill: '내가 만든 작은 편견과 국경을 넘어, 원수 같은 이방 도시의 사람들과 가축까지도 아끼시는 하나님의 크고 넓은 마음을 배우라고 부르신다.',
      context: '잔혹한 제국 앗수르의 수도 니느웨(오늘의 이라크 지역)로 가서 회개를 외치라는 명령을 받은 민족주의적 선지자의 갈등이다.',
      biblical: '요나의 사흘 밤낮 물고기 배 사건은 예수님께서 자신의 죽음과 부활의 유일한 표적("요나의 표적", 마 12:40)으로 삼으셨다.',
      systematic: '보편적 구원 의지(선교적 신론), 은혜의 주권과 인간의 편협함 대비, 회개와 용서의 복음을 생생히 증언한다.',
      historical: '요나서는 구약에서 가장 강력한 타문화 선교의 헌장으로, 세계 선교 역사에서 끊임없이 재발견되어 왔다.',
      practical: '나에게 "니느웨"는 누구인가? 언어와 문화, 종교가 다른 이슬람권·중앙아시아·남아시아 이웃들을 향한 하나님의 아끼시는 마음을 품게 한다.'
    }
  }),
  makeBook({ id: 33, code: 'MIC', wldeh: 'micah', ko: '미가', abbr: ['미', '미가'], en: 'Micah', testament: 'OT', category: '소선지서', chapters: 7,
    author: '모레셋 사람 미가', date: '주전 735~700년경', recipients: '권력자의 수탈에 신음하던 유다와 사마리아 백성',
    theme: '정의·인자·겸손의 삶과 베들레헴에서 나실 평화의 통치자', keyVerse: '미가 6:8',
    theology: {
      godWill: '수천 마리 제물보다 "정의를 행하며 인자를 사랑하며 겸손하게 하나님과 함께 행하는 것"을 원하시며, 작은 마을 베들레헴에서 참 목자를 보내신다.',
      context: '이사야와 동시대에 시골 출신 선지자가 수도권 권력층과 타락한 종교 지도자들의 수탈을 고발한 시기다.',
      biblical: '베들레헴 탄생 예언(5:2)은 마태복음 2장 6절에서 동방박사와 대제사장들에게 예수 탄생지로 정확히 인용된다.',
      systematic: '예배와 윤리의 정수(6:8), 메시아의 성육신과 선재성(5:2), 사죄와 긍휼의 언약을 통합한다.',
      historical: '미가 6장 8절은 종교개혁 이래 모든 그리스도인의 균형 잡힌 제자도 요약으로 사랑받아 왔다.',
      practical: '신앙의 본질은 단순하고 선명하다. 공의로운 태도, 따뜻한 인자(헤세드), 그리고 하나님 앞에서의 깊은 겸손으로 오늘을 걷는다.'
    }
  }),
  makeBook({ id: 34, code: 'NAM', wldeh: 'nahum', ko: '나훔', abbr: ['나', '나훔'], en: 'Nahum', testament: 'OT', category: '소선지서', chapters: 3,
    author: '엘고스 사람 나훔', date: '주전 663~612년경', recipients: '앗수르의 폭정 아래 짓눌리던 유다 백성',
    theme: '악한 폭력 제국의 종말과 환난 날에 산성 되시는 여호와의 위로', keyVerse: '나훔 1:7',
    theology: {
      godWill: '여호와는 노하기를 더디하시나 죄악을 결코 방치하지 않으시며, 잔혹한 억압을 끝내시고 자기를 의지하는 자들의 피난처가 되어 주신다.',
      context: '요나 이후 100여 년 만에 다시 교만과 폭력으로 돌아선 앗수르 수도 니느웨의 멸망(BC 612)을 앞둔 시점이다.',
      biblical: '"아름다운 소식, 평화를 공포하는 자의 발"(1:15)은 이사야 52:7과 로마서 10:15의 복음 전도 찬가로 이어진다.',
      systematic: '하나님의 선하심과 공의로운 진노의 조화, 제국적 악의 한계와 신적 위로를 가르친다.',
      historical: '역사 속 독재와 폭정 아래 고통받던 교회들에게 나훔은 역사의 최종 판결자가 하나님이심을 증언해 왔다.',
      practical: '악의 승리는 영구하지 않다. 불의가 거세 보이는 날에도 환난 날에 산성 되시는 하나님께 피하며 평화의 소식을 전한다.'
    }
  }),
  makeBook({ id: 35, code: 'HAB', wldeh: 'habakkuk', ko: '하박국', abbr: ['합', '하박'], en: 'Habakkuk', testament: 'OT', category: '소선지서', chapters: 3,
    author: '하박국', date: '주전 608~598년경', recipients: '악인의 형통과 침략 위기 속에 흔들리는 신자들',
    theme: '오직 의인은 믿음으로 말미암아 살리라, 없어도 기뻐하는 찬양', keyVerse: '하박국 2:4',
    theology: {
      godWill: '왜 악인이 형통하며 더 악한 바벨론으로 유다를 치시는지 질문하는 정직한 기도를 받으시고, 더디더라도 반드시 이루어질 의의 비전과 믿음의 삶을 주신다.',
      context: '유다 내부의 불의가 깊어지고 신흥 강대국 바벨론의 침공이 임박했던 절박한 시기다.',
      biblical: '"의인은 그의 믿음으로 말미암아 살리라"(2:4)는 로마서 1:17, 갈라디아서 3:11, 히브리서 10:38에서 신약 복음의 핵심 축이 되었다.',
      systematic: '이신칭의와 믿음의 신실성, 신정론과 질문하는 기도, 조건을 초월한 구원의 기쁨을 계시한다.',
      historical: '마르틴 루터의 종교개혁과 근대 복음주의 신앙의 불꽃을 지핀 구약의 작은 불씨이다.',
      practical: '하나님께 정직하게 "어찌하여?"라고 묻는 기도는 불신이 아니라 깊은 신뢰의 시작이다. 무화과나무에 열매가 없어도 구원의 하나님 때문에 기뻐한다.'
    }
  }),
  makeBook({ id: 36, code: 'ZEP', wldeh: 'zephaniah', ko: '스바냐', abbr: ['습', '스바'], en: 'Zephaniah', testament: 'OT', category: '소선지서', chapters: 3,
    author: '스바냐 (히스기야의 현손)', date: '주전 640~622년경', recipients: '영적 무감각과 우상숭배에 빠진 유다',
    theme: '여호와의 날의 심판, 그러나 구원하시는 하나님께서 너로 말미암아 기뻐하시리라', keyVerse: '스바냐 3:17',
    theology: {
      godWill: '안일한 우상숭배를 흔들어 깨우시는 심판 너머에, 겸손한 남은 자를 품으시고 기쁨을 이기지 못해 노래하시는 하나님 아버지의 사랑이 있음을 보이신다.',
      context: '므낫세·아몬의 긴 타락 통치 이후 요시야 개혁 직전의 어두운 유다 사회다.',
      biblical: '만민의 입술을 깨끗하게 하여 주를 부르게 한다는 약속(3:9)은 오순절과 열방의 예배(계 7장)로 성취된다.',
      systematic: '심판과 구원의 양면성, 남은 자 신학, 열방의 회복과 하나님께서 백성에게 품으시는 사랑의 기쁨을 전한다.',
      historical: '스바냐 3장 17절은 모든 시대의 목회와 영적 위로의 가장 사랑받는 찬양 구절이 되었다.',
      practical: '우리의 가치와 자존감은 성적이 아니라 "나로 말미암아 기쁨을 이기지 못하시며 잠잠히 사랑하시는" 주님의 시선에서 나온다.'
    }
  }),
  makeBook({ id: 37, code: 'HAG', wldeh: 'haggai', ko: '학개', abbr: ['학', '학개'], en: 'Haggai', testament: 'OT', category: '소선지서', chapters: 2,
    author: '학개', date: '주전 520년경', recipients: '경제난으로 성전 재건을 중단하고 자기 집만 꾸미던 귀환민',
    theme: '우선순위의 회복: 먼저 하나님의 집을 세울 때 임하는 평강과 영광', keyVerse: '학개 2:9',
    theology: {
      godWill: '내 집을 먼저 돌보느라 성전을 황폐케 한 우선순위를 되돌리게 하시고, 비록 초라해 보여도 나중 영광이 이전 영광보다 크리라고 격려하신다.',
      context: '페르시아 시대의 경제 침체와 방해 속에서 16년간 성전 재건이 멈춰 버린 무기력의 시기다.',
      biblical: '만국의 보배와 크고 새로운 평강(샬롬)이 임할 성전은 참 성전이신 예수 그리스도와 성령이 거하시는 교회(엡 2장)로 완성된다.',
      systematic: '하나님 나라의 우선순위(마 6:33), 임재의 약속("내가 너희와 함께"), 종말론적 영광의 회복을 선포한다.',
      historical: '학개는 위축된 시대마다 교회가 물량적 비교를 넘어 하나님의 임재를 다시 신뢰하도록 깨워 왔다.',
      practical: '생활이 팍팍할수록 "내 집"만 챙기기 쉽다. 삶의 우선순위를 주께 맞추고, 오늘 내가 서 있는 공동체를 힘써 세울 때 하늘의 평강이 임한다.'
    }
  }),
  makeBook({ id: 38, code: 'ZEC', wldeh: 'zechariah', ko: '스가랴', abbr: ['슥', '스가'], en: 'Zechariah', testament: 'OT', category: '소선지서', chapters: 14,
    author: '베레갸의 아들 스가랴', date: '주전 520~480년경', recipients: '성전 재건과 미래 소망이 절실한 귀환 공동체',
    theme: '오직 나의 영으로 되느니라, 나귀 타고 오시는 겸손한 왕 메시아', keyVerse: '스가랴 4:6',
    theology: {
      godWill: '힘과 능력이 아닌 오직 하나님의 영으로 회복을 이루시며, 겸손히 나귀를 타고 찔림을 당할 메시아 왕을 통해 온 세상의 죄를 씻는 샘을 여신다.',
      context: '학개와 함께 낙심한 포로 귀환 공동체에게 여덟 환상과 메시아 예언으로 거대한 구속사적 시야를 열어준 시기다.',
      biblical: '복음서 수난 기사에서 가장 많이 인용되는 구약 책 중 하나다(나귀 입성 9:9, 은 삼십 11:12, 찔림 12:10, 흩어지는 양 13:7).',
      systematic: '성령 의존적 사역론, 메시아의 겸손과 대속적 수난, 종말론적 하나님 나라와 우주적 예배를 계시한다.',
      historical: '초대 교회는 종려주일과 성금요일의 신비를 이해하는 핵심 열쇠로 스가랴를 깊이 묵상했다.',
      practical: '세상의 규모와 스펙이 아니라 "오직 나의 영으로" 일하는 영성을 회복한다. 겸손한 왕의 길을 따라 온유와 화평의 통로를 놓는다.'
    }
  }),
  makeBook({ id: 39, code: 'MAL', wldeh: 'malachi', ko: '말라기', abbr: ['말', '말라'], en: 'Malachi', testament: 'OT', category: '소선지서', chapters: 4,
    author: '말라기', date: '주전 440~430년경', recipients: '하나님의 사랑을 의심하고 형식적 예배를 드리던 포로 후기 백성',
    theme: '내가 너희를 사랑하였노라, 의로운 해와 엘리야의 파송 약속', keyVerse: '말라기 4:2',
    theology: {
      godWill: '냉소와 타성에 젖은 백성의 변명들을 사랑의 논쟁으로 뚫으시고, 참된 경외와 온전한 헌신, 가정의 신실함을 통해 메시아의 길을 예비하게 하신다.',
      context: '성전 재건 후 기대한 번영이 오지 않자 제사장들의 무성의, 이혼과 불의, 냉소주의가 만연하던 구약의 마지막 시대다.',
      biblical: '주의 길을 준비하는 사자(3:1)와 엘리야(4:5)는 세례 요한으로 성취되어 신약 마태복음과 마가복음의 서문을 여는 다리 역할을 한다.',
      systematic: '변함없는 언약 사랑, 예배의 진정성과 청지기 정신, 가정의 언약 윤리, 치유하는 의의 태양(그리스도)의 종말론을 담는다.',
      historical: '약 400년의 신구약 중간기를 앞두고 구약 정경의 마지막을 "저주가 아닌 돌이킴과 치유의 소망"으로 닫았다.',
      practical: '신앙이 익숙해질 때 찾아오는 매너리즘을 경계한다. 가정 안에서 부모와 자녀의 마음이 서로 돌아오게 하는 화해의 사명을 감당한다.'
    }
  }),

  // ======================== 신약 27권 (NT) ========================
  // 복음서 (4)
  makeBook({ id: 40, code: 'MAT', wldeh: 'matthew', ko: '마태복음', abbr: ['마', '마태'], en: 'Matthew', testament: 'NT', category: '복음서', chapters: 28,
    author: '마태 (세리 출신 예수님의 사도, 전통적 저자)', date: '주후 55~65년경 (또는 70년경)', recipients: '구약의 약속과 율법에 정통한 유대계 그리스도인 공동체 및 열방의 교회',
    theme: '구약의 언약을 성취하시는 왕 메시아, 임마누엘 예수 그리스도와 제자도', keyVerse: '마태복음 1:1',
    theology: {
      godWill: '아브라함과 다윗에게 하신 옛 언약을 예수 그리스도 안에서 신실하게 성취하셨음을 확증하시며, 유대인뿐 아니라 모든 민족을 제자 삼아 세상 끝날까지 함께하시겠다는 뜻이다.',
      context: '로마 제국의 식민 지배와 제2성전 유대교의 율법주의적 갈등 속에서, "예수가 정말 구약이 기다린 메시아인가? 율법과 이방인은 어떻게 되는가?"라는 질문에 답한다.',
      biblical: '구약 인용("이는 선지자로 하신 말씀을 이루려 하심이니")이 60회 이상 등장하며, 산상수훈(새 모세), 임마누엘(1:23 → 28:20) 수미상관 구조로 신구약을 하나로 묶는다.',
      systematic: '기독론(다윗의 자손·임마누엘·하나님의 아들), 하나님 나라(천국) 신학, 교회론(에클레시아가 복음서 중 유일하게 등장), 율법의 완성(마 5:17)과 대위임령 선교론을 정립한다.',
      historical: '초대 교회부터 "교회의 복음서"로 가장 먼저, 가장 널리 읽히고 예전에 사용되었으며, 종교개혁 전통은 산상수훈과 부활 주님의 임마누엘 약속을 그리스도인 윤리의 기둥으로 삼았다.',
      practical: '지성적 고백과 순종하는 삶의 열매가 함께 가야 한다. 나와 함께 계신 임마누엘의 주님을 의지해 모든 민족(한국 땅의 외국인 이웃들)을 환대하고 제자로 세우는 삶을 산다.'
    }
  }),
  makeBook({ id: 41, code: 'MRK', wldeh: 'mark', ko: '마가복음', abbr: ['막', '마가'], en: 'Mark', testament: 'NT', category: '복음서', chapters: 16,
    author: '마가 요한 (베드로의 설교를 기록)', date: '주후 55~65년경 (가장 이른 복음서)', recipients: '로마 제국에서 박해와 고난을 겪던 이방계 그리스도인',
    theme: '섬기러 오셔서 대속물로 주시는 고난의 종·하나님의 아들 예수 그리스도', keyVerse: '마가복음 10:45',
    theology: {
      godWill: '세상의 힘이 아닌 십자가의 약함과 섬김으로 구원을 이루시는 하나님의 아들을 따르며, 고난 중에도 믿음을 지키는 참 제자도를 가르치신다.',
      context: '네로 황제의 박해가 다가오던 로마 공동체 속에서 "승리하는 메시아가 왜 십자가에 달리셨는가?"에 답하는 긴박하고 생생한 복음이다.',
      biblical: '이사야 53장의 고난받는 종과 다니엘 7장의 인자가 10:45 한 절에서 결합하여 십자가 복음의 핵심을 이룬다.',
      systematic: '십자가 신학(메시아 비밀), 성육신과 섬김의 기독론, 부인·자기 십자가의 제자도, 즉각적 순종을 강조한다.',
      historical: '현대 성서학에서 복음서 중 가장 먼저 기록된 원형으로 재조명되었으며, 고난받는 교회의 위로의 복음이 되었다.',
      practical: '신앙은 높은 자리가 아니라 먼저 섬기고 낮아지는 길이다. 삶의 위기 앞에서도 "곧" 순종하고 십자가의 주님을 따르는 용기를 품는다.'
    }
  }),
  makeBook({ id: 42, code: 'LUK', wldeh: 'luke', ko: '누가복음', abbr: ['눅', '누가'], en: 'Luke', testament: 'NT', category: '복음서', chapters: 24,
    author: '의사 누가 (바울의 동역자)', date: '주후 60~62년경', recipients: '데오빌로와 헬라·이방 세계의 구도자들',
    theme: '잃어버린 자를 찾아 구원하시며 만민에게 기쁨이 되는 보편적 구원자', keyVerse: '누가복음 19:10',
    theology: {
      godWill: '사회적 약자, 여인, 병자, 세리, 이방인까지 차별 없이 찾아오시는 하나님의 긍휼과 성령의 기쁨을 모든 민족에게 확증하신다.',
      context: '그레코-로만 세계의 계급·인종 장벽 속에서 역사가의 정밀한 조사로 복음의 역사적 신빙성과 보편성을 증언했다.',
      biblical: '선한 사마리아인, 돌아온 탕자, 엠마오 부활 현현 등 오직 누가에만 담긴 보물들이 하나님의 아버지 마음을 가장 생생히 보여준다.',
      systematic: '성령 기독론, 보편 구원론, 기도와 찬양의 영성, 재물과 가난한 자를 향한 하나님 나라의 정의를 선포한다.',
      historical: '마리아의 찬가 등 누가의 찬양시는 초대 교회부터 오늘날까지 기독교 예전과 찬송의 심장이 되었다.',
      practical: '잃어버린 한 영혼을 향한 주님의 시선을 회복한다. 나와 다른 배경·언어·국적을 가진 이웃(이주민·약자)의 친절한 이웃이 된다.'
    }
  }),
  makeBook({ id: 43, code: 'JHN', wldeh: 'john', ko: '요한복음', abbr: ['요', '요한'], en: 'John', testament: 'NT', category: '복음서', chapters: 21,
    author: '세베대의 아들 사도 요한 (전통)', date: '주후 85~95년경 (에베소)', recipients: '헬라·유대 혼합 사회 속에서 예수님이 누구신지 묻는 모든 믿는 이',
    theme: '태초부터 계신 말씀이 육신이 되심(성육신), 믿음으로 얻는 영생', keyVerse: '요한복음 3:16',
    theology: {
      godWill: '세상을 이처럼 사랑하사 독생자를 주셨으니, 그를 믿는 자마다 멸망하지 않고 오늘 여기서부터 영원한 생명(하나님을 아는 생명)을 누리게 하시려는 뜻이다.',
      context: '제2성전 멸망 이후 회당과의 분리, 초기 영지주의의 성육신 부정, 로마 황제 숭배가 겹치던 소아시아 교회 환경이다.',
      biblical: '"태초에 말씀이 계시니라"(1:1)는 창세기 1:1을 새 창조로 열어젖히며, 7가지 표적과 7가지 "나는 ~이다(Ego Eimi)" 선언으로 하나님의 현현을 선포한다.',
      systematic: '로고스 성육신 기독론, 삼위일체(아버지·아들·보혜사 성령), 중생과 영생(실현된 종말론), 믿음과 사랑의 연합 교리의 최고봉이다.',
      historical: '니케아·칼케돈 공의회의 삼위일체·기독론 정립과 아우구스티누스·루터·칼빈·김재진 교수의 보혜사 성령론·생명 신학에 결정적 토대를 놓았다.',
      practical: '영생은 죽은 뒤의 연장선이 아니라 지금 부활하신 주님을 믿고 사랑하며 누리는 생명의 관계다. 말씀과 성령 안에 거하며 서로 사랑하는 증거를 남긴다.'
    }
  }),

  // 역사서 (1)
  makeBook({ id: 44, code: 'ACT', wldeh: 'acts', ko: '사도행전', abbr: ['행', '사도'], en: 'Acts', testament: 'NT', category: '역사서', chapters: 28,
    author: '의사 누가', date: '주후 62~64년경', recipients: '데오빌로와 선교적 정체성을 배우는 모든 교회',
    theme: '부활하신 주님께서 성령을 통해 땅 끝까지 복음을 확장하시는 역사', keyVerse: '사도행전 1:8',
    theology: {
      godWill: '예루살렘의 울타리를 넘어 유대와 사마리아와 땅 끝까지 복음이 전파되며, 언어와 민족을 초월해 하나 되는 성령 공동체(교회)를 세우시려는 뜻이다.',
      context: '유대 작은 종파로 오해받던 교회가 오순절 성령 강림 이후 헬라·로마 제국의 심장부 로마까지 거침없이 확산되던 초기 선교 시대다.',
      biblical: '오순절 방언(2장)은 바벨탑의 언어 분열(창 11장)을 그리스도 안에서 치유하여 모든 민족이 자기 언어로 복음을 듣는 새 창조의 사건이다.',
      systematic: '성령론(선교의 주체), 교회론(코이노니아와 말씀·기도·나눔), 부활 케리그마, 이방인 포용과 선교적 신학을 세운다.',
      historical: '초대 교회의 부흥, 근대 세계 선교, 그리고 오늘날 한국 내 다문화 선교의 살아 있는 교과서다.',
      practical: '오순절의 기적은 모든 외국인이 자기 나라 말로 하나님의 큰 일을 듣게 하신 사건이다. 이 프로그램으로 우즈벡·이란·스리랑카 이웃의 언어로 말씀을 나누는 일이 곧 사도행전의 연장이다.'
    }
  }),

  // 바울서신 (13)
  makeBook({ id: 45, code: 'ROM', wldeh: 'romans', ko: '로마서', abbr: ['롬', '로마'], en: 'Romans', testament: 'NT', category: '바울서신', chapters: 16,
    author: '사도 바울', date: '주후 57년경 (고린도에서 기록)', recipients: '유대계와 이방계 성도가 함께 모인 로마 교회',
    theme: '하나님의 의, 믿음으로 말미암는 칭의, 성령 안의 새 생명과 산 제사의 삶', keyVerse: '로마서 1:16-17',
    theology: {
      godWill: '인종과 율법의 경계 없이 모든 사람이 죄인이나 오직 예수 그리스도를 믿는 믿음으로 값없이 의롭다 하심을 얻어 한 새 공동체로 하나님께 영광 돌리길 원하신다.',
      context: '클라우디우스 황제의 유대인 추방령 이후 로마에 복귀한 유대계 신자들과 다수를 차지한 이방계 신자들 사이에 긴장이 흐르던 시기다.',
      biblical: '아담과 그리스도의 대조(5장), 아브라함의 믿음(4장), 하박국 2:4(1:17), 이스라엘과 이방인의 구원 계획(9-11장)이 구속사를 총망라한다.',
      systematic: '죄론, 이신칭의, 화목과 대속, 성화와 성령의 법(8장), 선택과 구원의 주권, 기독교 윤리와 상호 환대를 가장 체계적으로 논증한다.',
      historical: '아우구스티누스의 회심, 루터의 종교개혁, 웨슬리의 올더스게이트 체험, 칼 바르트의 『로마서 강해』 등 교회사 대변혁의 심장이었다.',
      practical: '자기 의와 비교 의식을 내려놓고 오직 은혜의 복음 위에 선다. 삶 전체를 거룩한 산 제물로 드리며 서로 다름을 환대하는 교회 공동체를 세운다.'
    }
  }),
  makeBook({ id: 46, code: '1CO', wldeh: '1-corinthians', ko: '고린도전서', abbr: ['고전'], en: '1 Corinthians', testament: 'NT', category: '바울서신', chapters: 16,
    author: '사도 바울', date: '주후 54~55년경 (에베소)', recipients: '분열과 도덕·은사 갈등을 겪던 항구 도시 고린도 교회',
    theme: '십자가의 지혜, 가장 큰 은사인 사랑, 몸의 부활의 확실성', keyVerse: '고린도전서 13:13',
    theology: {
      godWill: '세상의 지혜·능력·분파가 아닌 십자가의 지혜와 그리스도의 몸 된 하나 됨, 무엇보다 오래 참고 시기하지 않는 아가페 사랑으로 교회를 세우시려는 뜻이다.',
      context: '번화하고 타락한 헬라 항구 도시 고린도에서, 영적 교만·파벌·소송·우상 제물·은사 남용·부활 부인 등 현실 문제가 분출하던 공동체다.',
      biblical: '유월절 양이신 그리스도(5:7), 새 언약 성찬(11장), 사랑장(13장), 구약과 역사적 증인이 보증하는 그리스도의 부활(15장)이 빛난다.',
      systematic: '십자가 신학, 교회론(한 몸과 다양한 지체), 성령 은사론과 사랑, 기독교 부활론(교회의 반석)을 정밀하게 세운다.',
      historical: '김재진 교수의 『예수의 부활, 교회의 반석』을 비롯한 모든 정통 신학이 고린도전서 15장의 역사적 부활 증언을 신앙의 출발점으로 삼는다.',
      practical: '아무리 뛰어난 지식과 은사가 있어도 사랑이 없으면 울리는 꽹과리다. 분열된 세상과 교회 안에서 부활의 소망을 붙들고 끝까지 사랑하며 주의 일에 더욱 힘쓴다.'
    }
  }),
  makeBook({ id: 47, code: '2CO', wldeh: '2-corinthians', ko: '고린도후서', abbr: ['고후'], en: '2 Corinthians', testament: 'NT', category: '바울서신', chapters: 13,
    author: '사도 바울', date: '주후 55~56년경 (마게도냐)', recipients: '거짓 사도들의 비방 속에서 흔들리던 고린도 교회',
    theme: '질그릇에 담긴 보배, 약함 속에서 온전해지는 그리스도의 능력과 화목의 직분', keyVerse: '고린도후서 12:9',
    theology: {
      godWill: '화려한 성공의 스펙이 아니라 약함과 고난을 통과하는 진실한 사도의 삶을 통해, 모든 능력이 하나님께 있음을 밝히시고 화목의 복음을 맡기신다.',
      context: '바울의 사도권을 공격하는 "슈퍼 사도들"의 외적 카리스마와 금전적 과시에 고린도 성도들이 미혹되던 아픈 시기다.',
      biblical: '모세의 사라질 영광과 새 언약·성령의 영원한 영광을 대조하며(3장), "그리스도 안의 새로운 피조물"(5:17)을 선포한다.',
      systematic: '화목케 하시는 속죄론(5:18-21), 새 창조, 고난과 위로의 신학, 약함의 역설적 능력, 연보(연대와 나눔)의 은혜를 가르친다.',
      historical: '종교개혁의 십자가 신학(Theologia Crucis)은 화려한 영광 신학에 맞선 고린도후서의 핵심 통찰 위에 서 있다.',
      practical: '내 부족함과 가시가 오히려 주님의 은혜가 머무는 자리가 된다. 먼저 하나님과 화목된 자로서 갈등이 있는 가정과 사회에 화목의 직분을 감당한다.'
    }
  }),
  makeBook({ id: 48, code: 'GAL', wldeh: 'galatians', ko: '갈라디아서', abbr: ['갈', '갈라'], en: 'Galatians', testament: 'NT', category: '바울서신', chapters: 6,
    author: '사도 바울', date: '주후 48~49년경 (또는 53~55년)', recipients: '할례와 율법 행위를 복음에 덧붙이려던 갈라디아 교회들',
    theme: '오직 믿음으로 얻는 그리스도 안의 자유와 성령의 아홉 가지 열매', keyVerse: '갈라디아서 2:20',
    theology: {
      godWill: '인간의 행위나 혈통적 조건으로 구원을 보완하려는 다른 복음을 단호히 거부하고, 십자가 은혜가 주는 참된 자유로 서로 사랑의 종 노릇 하게 하신다.',
      context: '예루살렘에서 온 율법주의 교사들이 이방 신자들에게 할례와 율법 준수를 강요하여 복음의 순수성이 위협받던 위기였다.',
      biblical: '아브라함 언약의 상속자가 혈통이 아니라 믿음의 자손임을 밝히며(3장), 유대인·헬라인·종·자유인·남녀의 차별이 폐지됨을 선언한다(3:28).',
      systematic: '오직 은혜와 오직 믿음의 칭의론, 복음의 자유와 율법주의·방종주의 양극단 극복, 성령의 열매(성화)를 선명히 한다.',
      historical: '루터가 "나의 아내(케테)와 같다"고 부르며 종교개혁의 자유를 선포한 "기독교인의 자유 대헌장"이다.',
      practical: '복음에 어떤 조건도 더하지 않는다. 내가 그리스도와 함께 십자가에 못 박혔음을 고백하며, 사랑·희락·화평·온유의 성령의 열매로 이웃을 섬긴다.'
    }
  }),
  makeBook({ id: 49, code: 'EPH', wldeh: 'ephesians', ko: '에베소서', abbr: ['엡', '에베'], en: 'Ephesians', testament: 'NT', category: '바울서신', chapters: 6,
    author: '사도 바울', date: '주후 60~62년경 (로마 옥중)', recipients: '에베소 및 소아시아의 이방계·유대계 교회들',
    theme: '만물을 그리스도 안에서 통일하시는 하나님의 비밀과 한 새 사람 된 교회', keyVerse: '에베소서 2:8-9',
    theology: {
      godWill: '창세 전부터 계획하신 삼위일체 하나님의 구원 경륜으로, 막힌 담을 허물고 모든 민족을 그리스도 안의 한 몸(교회)으로 세워 영광 돌리시려는 뜻이다.',
      context: '아데미 여신 신전과 마술 문화, 로마 황제 숭배가 성행하던 소아시아 대도시 에베소 주변 교회에 보내진 회람 서신이다.',
      biblical: '이방인과 유대인 사이의 중간 막힌 담을 십자가로 허무신 사건(2:14)은 구약 선지자들의 열방 통합 약속의 찬란한 성취다.',
      systematic: '삼위일체적 구원 계획(1장), 은혜에 의한 구원과 선한 일(2:8-10), 우주적 교회론, 성령 충만과 가정 윤리, 하나님의 전신갑주 영적 전쟁을 다룬다.',
      historical: '종교개혁과 현대 에큐메니컬·다문화 교회론 모두 에베소서의 "하나 되게 하신 것"의 비전을 중심에 둔다.',
      practical: '언어·문화·국적의 막힌 담을 허무시는 주님의 뜻에 따라 다문화 이웃과 한 가족이 된다. 진리와 믿음과 말씀의 검으로 일상의 영적 싸움을 이긴다.'
    }
  }),
  makeBook({ id: 50, code: 'PHP', wldeh: 'philippians', ko: '빌립보서', abbr: ['빌', '빌립'], en: 'Philippians', testament: 'NT', category: '바울서신', chapters: 4,
    author: '사도 바울', date: '주후 61~62년경 (로마 옥중)', recipients: '유럽 첫 교회이자 바울의 선교 동역자 빌립보 교회',
    theme: '감옥에서도 넘치는 주 안의 기쁨, 그리스도의 겸비의 마음(케노시스)', keyVerse: '빌립보서 4:6-7',
    theology: {
      godWill: '형편이 아닌 "주 안에서" 항상 기뻐하고, 자기를 비워 죽기까지 복종하신 그리스도의 마음을 품어, 모든 염려를 기도로 맡기며 평강을 누리길 원하신다.',
      context: '로마 군인들의 퇴역 도시로 황제 숭배와 계급 자부심이 강했던 빌립보에, 감옥에 갇힌 바울이 감사와 기쁨으로 보낸 편지다.',
      biblical: '초대 교회의 그리스도 찬가(2:6-11)는 선재→비하(성육신·십자가)→승귀(주님 선포)의 구속사 전체를 압축한다.',
      systematic: '케노시스(자기 비움) 기독론, 하늘 시민권, 성화의 푯대와 달음질, 감사와 기도의 평강을 아름답게 전한다.',
      historical: '수많은 고난받는 성도들과 순교자들이 감옥과 병상에서 빌립보서의 기쁨으로 승리했다.',
      practical: '아무 것도 염려하지 않고 감사함으로 기도와 간구를 올릴 때 모든 지각에 뛰어난 평강이 마음과 생각을 지킨다. 먼저 겸손히 남을 나보다 낫게 여긴다.'
    }
  }),
  makeBook({ id: 51, code: 'COL', wldeh: 'colossians', ko: '골로새서', abbr: ['골', '골로'], en: 'Colossians', testament: 'NT', category: '바울서신', chapters: 4,
    author: '사도 바울', date: '주후 60~62년경 (로마 옥중)', recipients: '천사 숭배·금욕주의·세속 철학의 혼합주의에 노출된 골로새 교회',
    theme: '온 우주 위에 뛰어나신 그리스도의 충만함과 탁월함', keyVerse: '골로새서 1:15-16',
    theology: {
      godWill: '세상의 초등학문이나 다른 영적 매개체를 덧붙일 필요 없이, 오직 보이지 않는 하나님의 형상이신 그리스도 한 분만으로 완전하고 충만함을 깨닫게 하신다.',
      context: '유대 율법주의, 신비주의적 천사 숭배, 금욕주의가 결합된 "골로새 이단"이 복음의 충분성을 흔들던 상황이다.',
      biblical: '1장의 그리스도 찬가는 창조주이자 새 창조(부활의 맏아들)이신 주님이 만물 위에 으뜸이심을 선언한다.',
      systematic: '우주적 기독론, 그리스도의 유일성과 충분성, 위의 것을 찾는 성화(옛 사람 벗고 새 사람 입음), 가정과 일터의 윤리를 정립한다.',
      historical: '혼합주의와 종교다원주의가 거센 모든 시대(고대부터 현대까지)에 교회의 유일한 토대를 지키는 방파제 역할을 했다.',
      practical: '불안할수록 복음 외에 다른 것을 찾게 된다. 오직 그리스도만으로 충분하다는 확신 아래 무슨 일을 하든지 주께 하듯 마음을 다해 행한다.'
    }
  }),
  makeBook({ id: 52, code: '1TH', wldeh: '1-thessalonians', ko: '데살로니가전서', abbr: ['살전'], en: '1 Thessalonians', testament: 'NT', category: '바울서신', chapters: 5,
    author: '사도 바울', date: '주후 50~51년경 (가장 이른 바울서신 중 하나)', recipients: '환난 중에도 믿음·사랑·소망의 본이 된 데살로니가 교회',
    theme: '재림의 소망 안에서 거룩하게 살며 항상 기뻐하고 쉬지 말고 기도함', keyVerse: '데살로니가전서 5:16-18',
    theology: {
      godWill: '죽음과 환난 앞에서도 소망 없는 자처럼 슬퍼하지 않고, 반드시 다시 오실 주님을 기다리며 거룩함과 감사와 기도로 오늘을 성실히 살게 하신다.',
      context: '박해 속에 바울이 급히 떠난 신생 교회가 먼저 세상을 떠난 성도들의 운명과 주님의 재림을 걱정하던 상황이다.',
      biblical: '믿음의 역사, 사랑의 수고, 소망의 인내(1:3)와 주의 재림·부활 소망(4장)이 구약의 여호와의 날을 완성한다.',
      systematic: '종말론(파루시아 재림과 부활), 삼중 덕목(믿음·소망·사랑), 거룩한 성화, 기쁨·기도·감사의 뜻을 가르친다.',
      historical: '초대 교회의 마라나타("주 예수여 오시옵소서") 신앙의 가장 원초적이고 따뜻한 숨결을 간직한 편지다.',
      practical: '항상 기뻐하고 쉬지 말고 기도하며 범사에 감사하는 것이 그리스도 안에서 우리를 향하신 하나님의 뜻이다. 재림 소망은 도피가 아니라 오늘의 성실이다.'
    }
  }),
  makeBook({ id: 53, code: '2TH', wldeh: '2-thessalonians', ko: '데살로니가후서', abbr: ['살후'], en: '2 Thessalonians', testament: 'NT', category: '바울서신', chapters: 3,
    author: '사도 바울', date: '주후 51~52년경', recipients: '거짓 재림 소문과 박해로 흔들리던 데살로니가 교회',
    theme: '재림을 둘러싼 혼란을 바로잡는 분별력과 일상의 성실한 노동 윤리', keyVerse: '데살로니가후서 3:10',
    theology: {
      godWill: '거짓 종말론에 요동하지 않고 진리의 말씀을 굳게 붙들며, 끝까지 인내하고 자기 몫의 정직한 노동을 감당하는 건강한 종말 신앙을 세우신다.',
      context: '"주의 날이 이미 임했다"는 왜곡된 소문으로 일부가 생업을 포기하고 혼란에 빠졌던 신생 공동체다.',
      biblical: '불법의 사람과 악의 최후를 경고하며 결국 주님이 입의 기운으로 이기시고 평강의 주께서 함께하심을 확증한다.',
      systematic: '건전한 종말론(시한부 종말론 경계), 하나님의 공의로운 심판, 기독교 노동과 성실의 윤리를 다룬다.',
      historical: '교회사 속 수많은 종말론적 광신과 게으름을 분별하고 개혁하는 성경적 기준이 되었다.',
      practical: '건강한 종말 신앙은 극단으로 치닫지 않고 조용히 자기 손으로 일하며 선을 행하다가 낙심하지 않는 삶이다.'
    }
  }),
  makeBook({ id: 54, code: '1TI', wldeh: '1-timothy', ko: '디모데전서', abbr: ['딤전'], en: '1 Timothy', testament: 'NT', category: '바울서신', chapters: 6,
    author: '사도 바울', date: '주후 63~65년경', recipients: '에베소 교회를 목회하는 젊은 동역자 디모데',
    theme: '하나님의 집인 교회의 바른 질서, 건전한 교훈, 경건의 훈련', keyVerse: '디모데전서 2:4',
    theology: {
      godWill: '모든 사람이 구원을 받으며 진리를 아는 데 이르길 원하시며, 바른 복음과 공적 기도, 성숙한 직분자를 통해 교회가 진리의 기둥과 터가 되게 하신다.',
      context: '에베소 교회에 거짓 교훈(신화·족보 논쟁·금욕주의)이 스며들고 목회적 질서가 절실했던 후기 사도 시대다.',
      biblical: '오직 한 중보자 예수 그리스도(2:5)가 구약 제사장직과 열방 구원의 소망을 완전히 성취하신다.',
      systematic: '교회론(직분론: 감독·집사), 목회신학, 보편적 구원 의지, 경건과 자족(6:6)의 경제 윤리를 세운다.',
      historical: '전통적 교회의 공적 예배, 지도자 검증 기준, 모든 민족·권력자를 위한 중보기도 규범의 기초가 되었다.',
      practical: '말씀과 경건의 훈련은 범사에 유익하다. 돈을 사랑하는 탐심을 경계하고, 세대를 넘어 본이 되는 신앙인으로 자라간다.'
    }
  }),
  makeBook({ id: 55, code: '2TI', wldeh: '2-timothy', ko: '디모데후서', abbr: ['딤후'], en: '2 Timothy', testament: 'NT', category: '바울서신', chapters: 4,
    author: '사도 바울 (유언적 마지막 서신)', date: '주후 66~67년경 (로마 순교 직전)', recipients: '눈물과 두려움 속에 있던 영적 아들 디모데와 다음 세대 교회',
    theme: '성경의 영감, 복음을 위해 함께 받는 고난, 다음 세대로의 신실한 전수', keyVerse: '디모데후서 3:16-17',
    theology: {
      godWill: '두려워하는 영이 아니라 능력과 사랑과 절제하는 영을 주시며, 하나님의 감동으로 된 성경을 때를 얻든지 못 얻든지 전파하는 다음 세대 증인을 세우신다.',
      context: '네로 황제의 박해 속에 바울이 순교를 눈앞에 두고 차가운 감옥에서 외로움 속에 남긴 마지막 당부다.',
      biblical: '구약의 하나님의 말씀이 예수 그리스도 안에서 구원에 이르는 지혜를 주는 살아 있는 성경으로 계승됨을 선포한다.',
      systematic: '성경론(하나님의 감동으로 된 말씀의 영감과 유익), 복음의 계승과 제자 재생산, 의의 면류관의 종말론적 소망을 확증한다.',
      historical: '종교개혁의 Sola Scriptura(오직 성경)와 전 세계 모든 세대의 목회자·선교사 파송의 유언적 지침이다.',
      practical: '선한 싸움을 싸우고 달려갈 길을 마치고 믿음을 지키는 것이 인생의 가장 큰 영광이다. 흔들릴 때일수록 말씀으로 돌아가 다음 세대에 전수한다.'
    }
  }),
  makeBook({ id: 56, code: 'TIT', wldeh: 'titus', ko: '디도서', abbr: ['딛', '디도'], en: 'Titus', testament: 'NT', category: '바울서신', chapters: 3,
    author: '사도 바울', date: '주후 63~65년경', recipients: '그레데 섬의 교회를 정돈하는 동역자 디도',
    theme: '구원하는 은혜가 가르치는 경건한 삶과 선한 일의 열매', keyVerse: '디도서 2:11-12',
    theology: {
      godWill: '우리의 의로운 행위가 아니라 오직 주의 긍휼과 성령의 새롭게 하심으로 구원하신 뒤, 세상 속에서 선한 일에 열심인 백성으로 살게 하신다.',
      context: '거칠고 거짓이 만연하다고 알려졌던 지중해 그레데 섬에서, 바른 교리와 윤리적 본을 세워야 했던 선교 현장이다.',
      biblical: '하나님의 나타나신 은혜(2:11)가 과거의 구원, 현재의 성화, 미래의 복스러운 소망(그리스도의 영광)을 한눈에 엮는다.',
      systematic: '중생의 씻음과 성령의 새롭게 하심(3:5), 은혜와 선한 행실의 올바른 관계, 교회의 사회적 평판을 다룬다.',
      historical: '교회는 디도서를 통해 "진리는 반드시 사랑과 선한 삶의 아름다움으로 증명된다"는 공적 복음의 원칙을 지켰다.',
      practical: '어려운 문화 속에서도 험담을 멈추고 온유하며 선한 일에 힘써, 우리의 삶을 통해 복음의 교훈이 빛나게 한다.'
    }
  }),
  makeBook({ id: 57, code: 'PHM', wldeh: 'philemon', ko: '빌레몬서', abbr: ['몬', '빌레'], en: 'Philemon', testament: 'NT', category: '바울서신', chapters: 1,
    author: '사도 바울', date: '주후 60~62년경 (로마 옥중)', recipients: '골로새의 가정교회 지도자 빌레몬',
    theme: '도망친 종 오네시모를 종 이상 곧 사랑받는 형제로 영접하는 복음의 용서', keyVerse: '빌레몬서 1:16',
    theology: {
      godWill: '그리스도 안에서 신분과 과거의 허물을 넘어, 빚을 대신 갚으시는 대속의 사랑으로 서로를 형제·자매로 용서하고 영접하길 원하신다.',
      context: '로마 법상 사형도 가능했던 도망 노예 오네시모가 바울을 통해 회심한 뒤 주인 빌레몬에게 돌아가며 가져간 개인적·공적 편지다.',
      biblical: '"그가 네게 빚진 것이 있으면 내 앞으로 계산하라"(18절)는 그리스도께서 우리의 죄 값을 대신 담당하신 대속 복음의 생생한 그림자다.',
      systematic: '복음의 사회적 변혁(노예제와 계급 장벽을 안에서부터 허무는 형제애), 용서와 화해의 실천 신학을 압축한다.',
      historical: '근대 기독교 노예 해방 운동과 인권 평등 사상에 깊은 성경적 씨앗을 심어 준 짧은 보석 같은 서신이다.',
      practical: '복음은 내 안의 우월감과 묵은 원한을 녹인다. 언어·신분·배경이 다른 이들을 "종 이상 곧 사랑받는 형제"로 환대한다.'
    }
  }),

  // 일반서신 (8)
  makeBook({ id: 58, code: 'HEB', wldeh: 'hebrews', ko: '히브리서', abbr: ['히', '히브'], en: 'Hebrews', testament: 'NT', category: '일반서신', chapters: 13,
    author: '미상 (초대 교회 사도권 전승)', date: '주후 65~69년경 (성전 파괴 전)', recipients: '박해와 회유 속에 유대교로 되돌아가려던 유대계 그리스도인',
    theme: '더 뛰어나신 대제사장 예수 그리스도, 믿음의 주요 온전케 하시는 이', keyVerse: '히브리서 12:2',
    theology: {
      godWill: '구약의 천사·모세·레위 제사장·희생 제물보다 월등히 완전하신 아들의 단번에 이루신 구원을 굳게 붙들고, 뒤로 물러가지 말고 본향까지 믿음으로 인내하라고 격려하신다.',
      context: '로마와 유대 사회 양쪽의 압박 속에서 구약의 눈에 보이는 성전 예배로 회귀하고픈 유혹을 받던 공동체다.',
      biblical: '구약의 모든 모형(안식, 제사장, 장막, 피의 언약, 새 언약)이 그리스도 안에서 어떻게 성취되었는지 풀어내는 최고의 신구약 해설서다.',
      systematic: '기독론(선지자·제사장·왕), 완전한 속죄론(단번에 이루신 영원한 제사), 믿음의 정의(11장), 인내와 천상 본향의 종말론을 세운다.',
      historical: '초대 교회의 제사·예전 이해와 종교개혁의 "그리스도의 단번 속죄(그리스도 외 다른 희생제 없음)" 교리의 견고한 반석이다.',
      practical: '흔들릴 때마다 시선을 상황이나 나 자신에서 "믿음의 주요 또 온전하게 하시는 이인 예수"께 고정한다. 서로 돌아보아 사랑과 선행을 격려한다.'
    }
  }),
  makeBook({ id: 59, code: 'JAS', wldeh: 'james', ko: '야고보서', abbr: ['약', '야고'], en: 'James', testament: 'NT', category: '일반서신', chapters: 5,
    author: '주의 형제 야고보 (예루살렘 교회 지도자)', date: '주후 45~49년경 (매우 이른 서신)', recipients: '흩어져 사는 열두 지파(초기 그리스도인 공동체)',
    theme: '행함이 없는 믿음은 죽은 것, 시련을 이기는 지혜와 차별 없는 사랑', keyVerse: '야고보서 2:17',
    theology: {
      godWill: '말씀을 듣기만 하며 자신을 속이지 말고, 시험을 온전히 기뻐하며 말의 절제와 가난한 이웃을 돌보는 실천적 믿음으로 참 경건을 증명하길 원하신다.',
      context: '경제적 수탈과 차별 속에서 입술의 고백과 실제 삶이 어긋나던 초기 공동체를 깨우는 신약의 잠언 같은 서신이다.',
      biblical: '산상수훈의 윤리와 구약 지혜 문학의 전통이 야고보의 강렬한 실천적 언어로 되살아나 바울의 칭의와 상호 보완한다.',
      systematic: '살아 있는 믿음과 행함의 열매(칭의와 성화의 일체성), 하나님께 구하는 지혜, 언어 윤리와 사회적 정의를 강조한다.',
      historical: '루터는 초기의 오해를 넘어 후기에 믿음이 반드시 선한 행실로 드러남을 강조했고, 오늘날 교회는 복음의 공적 진실성을 회복하는 데 야고보를 붙든다.',
      practical: '나의 믿음은 내 지갑과 말투와 약자를 대하는 태도에서 드러난다. 차별 없이 이웃을 사랑하고, 고난 중에는 기도로 지혜를 구한다.'
    }
  }),
  makeBook({ id: 60, code: '1PE', wldeh: '1-peter', ko: '베드로전서', abbr: ['벧전'], en: '1 Peter', testament: 'NT', category: '일반서신', chapters: 5,
    author: '사도 베드로', date: '주후 62~64년경 (바벨론=로마)', recipients: '소아시아 곳곳에 흩어진 나그네 성도들',
    theme: '고난 중의 산 소망, 택하신 족속·왕 같은 제사장의 거룩한 정체성', keyVerse: '베드로전서 2:9',
    theology: {
      godWill: '세상에서 낯선 이방인과 나그네처럼 소외되고 고난받더라도, 그리스도의 부활로 거듭난 산 소망과 왕 같은 제사장의 존귀한 사명을 품고 아름다운 덕을 선포하게 하신다.',
      context: '로마 사회에서 황제 숭배와 향락 문화에 참여하지 않는다는 이유로 비난과 사회적 배제를 겪던 성도들이다.',
      biblical: '출애굽기 19장의 "제사장 나라, 거룩한 백성"과 이사야 53장의 고난받는 종의 발자취가 교회의 정체성으로 계승된다.',
      systematic: '부활을 통한 산 소망(중생), 만인제사장직(교회론), 고난의 신학적 의미와 온유한 변증(3:15), 영적 성장의 신학을 세운다.',
      historical: '종교개혁의 "만인제사장설"과 디아스포라 소수자 신앙 공동체의 위로의 기둥이 되었다.',
      practical: '고난 속에서도 소망의 이유를 묻는 이들에게 온유와 두려움으로 대답한다. 이 땅을 잠시 지나는 나그네로서 오늘의 이주민·나그네 이웃을 깊이 품는다.'
    }
  }),
  makeBook({ id: 61, code: '2PE', wldeh: '2-peter', ko: '베드로후서', abbr: ['벧후'], en: '2 Peter', testament: 'NT', category: '일반서신', chapters: 3,
    author: '사도 베드로', date: '주후 65~67년경', recipients: '거짓 교사들과 재림 지연의 조롱에 직면한 교회들',
    theme: '예수 그리스도를 아는 지식에서의 성장, 의가 있는 새 하늘과 새 땅', keyVerse: '베드로후서 3:18',
    theology: {
      godWill: '아무도 멸망하지 않고 다 회개하기를 기다리시는 오래 참으심을 오해하지 말고, 거짓 교훈을 분별하며 은혜와 주를 아는 지식에서 자라가길 원하신다.',
      context: '사도 세대가 저물고 재림이 늦어진다는 조롱과 도덕적 방종을 부추기는 거짓 교사들이 교회 안에 침투하던 위기다.',
      biblical: '변화산의 증언과 예언의 말씀(성령의 감동하심)으로 구약과 신약(바울 서신 포함)의 권위를 굳건히 증언한다.',
      systematic: '성경의 성령 영감론(1:21), 신적 성품에 참여함과 8단계 성화, 재림의 확실성과 새 하늘과 새 땅의 우주적 갱신을 밝힌다.',
      historical: '교회는 모든 시대의 신앙적 냉소와 사이비 교훈 앞에서 베드로후서의 분별력과 소망의 인내를 의지해 왔다.',
      practical: '하루는 천 년 같고 천 년은 하루 같은 주님의 시간표를 신뢰한다. 믿음에 덕·지식·절제·인내·경건·형제 우애·사랑을 부지런히 더한다.'
    }
  }),
  makeBook({ id: 62, code: '1JN', wldeh: '1-john', ko: '요한일서', abbr: ['요일'], en: '1 John', testament: 'NT', category: '일반서신', chapters: 5,
    author: '사도 요한', date: '주후 85~95년경 (에베소)', recipients: '성육신 부정과 분열로 상처 입은 소아시아 가정교회들',
    theme: '하나님은 빛이시요 사랑이시라, 참된 믿음과 형제 사랑으로 얻는 구원의 확신', keyVerse: '요한일서 4:8',
    theology: {
      godWill: '예수께서 육체로 오신 역사적 사실을 굳게 믿고, 빛 가운데 행하며 말과 혀로만 아니라 행함과 진실함으로 서로 사랑하여 기쁨이 충만하고 영생의 확신을 갖게 하신다.',
      context: '예수의 실제 육체적 성육신과 십자가를 부정하며 윤리적 무관심을 조장하던 초기 가현설(영지주의)의 분열 직후다.',
      biblical: '태초부터 있는 생명의 말씀을 직접 보고 만진 사도적 증언으로, 사랑의 계명이 영원한 새 계명으로 꽃핀다.',
      systematic: '하나님의 본성(빛과 사랑), 성육신 기독론의 시금석, 구원의 확신, 사랑과 진리의 불가분성, 이기는 믿음을 가르친다.',
      historical: '기독교 영성사와 개혁 신학의 확신론에서 요한일서는 "하나님께 난 자"의 진위를 살피는 따뜻한 거울로 쓰였다.',
      practical: '하나님을 사랑한다고 말하면서 눈에 보이는 형제·이웃을 미워할 수 없다. 오늘 나에게 다가온 이웃에게 말과 혀를 넘어 구체적인 행함과 진실함으로 사랑한다.'
    }
  }),
  makeBook({ id: 63, code: '2JN', wldeh: '2-john', ko: '요한이서', abbr: ['요이'], en: '2 John', testament: 'NT', category: '일반서신', chapters: 1,
    author: '장로 요한 (사도 요한)', date: '주후 85~95년경', recipients: '택하심을 받은 부녀와 그 자녀들(가정교회)',
    theme: '진리 안에서 서로 사랑함과 거짓 가르침에 대한 건강한 분별', keyVerse: '요한이서 1:6',
    theology: {
      godWill: '사랑이 진리 없는 무분별한 타협이 되지 않고, 진리가 사랑 없는 차가운 교리가 되지 않도록 둘의 거룩한 균형을 지키게 하신다.',
      context: '순회 교사들을 환대하는 초대 교회의 전통을 악용해 거짓 복음을 퍼뜨리던 미혹자들을 분별해야 했던 상황이다.',
      biblical: '처음부터 들은 사랑의 계명과 그리스도의 육체로 오심의 고백을 동시에 수호한다.',
      systematic: '진리와 사랑의 조화, 그리스도론의 정통성 수호, 교회의 건강한 환대와 경계 설정을 가르친다.',
      historical: '교회는 이 짧은 편지를 통해 환대의 미덕과 교리적 분별력을 함께 지키는 지혜를 배웠다.',
      practical: '이웃을 따뜻하게 환대하되 복음의 핵심(예수 그리스도의 성육신과 대속)에는 분명하고 겸손하게 서 있는 균형을 훈련한다.'
    }
  }),
  makeBook({ id: 64, code: '3JN', wldeh: '3-john', ko: '요한삼서', abbr: ['요삼'], en: '3 John', testament: 'NT', category: '일반서신', chapters: 1,
    author: '장로 요한 (사도 요한)', date: '주후 85~95년경', recipients: '진리 안에서 환대를 실천한 신실한 평신도 가이오',
    theme: '나그네 된 복음의 일꾼들을 환대하여 진리를 위하여 함께 일하는 자', keyVerse: '요한삼서 1:8',
    theology: {
      godWill: '으뜸 되기를 좋아하는 교권적 독선을 버리고, 낯선 복음의 나그네와 이웃을 정성껏 환대함으로써 선교의 동역자가 되길 기뻐하신다.',
      context: '가이오의 아름다운 환대와 디오드레베의 배타적 권력 남용이 대조되던 초대 가정교회의 현실이다.',
      biblical: '예수님의 "너희를 영접하는 자는 나를 영접하는 것"(마 10:40)이라는 말씀의 살아 있는 실천 사례다.',
      systematic: '환대의 신학(선교적 동역), 겸손한 교회 리더십, 선한 것을 본받는 공동체 윤리를 보여준다.',
      historical: '이름 없는 많은 평신도들이 가이오처럼 순회 선교사들과 나그네들을 품으며 초대 교회의 기적적인 확산을 이끌었다.',
      practical: '멀리 떠나지 못해도 우리 곁에 온 외국인과 복음의 일꾼을 진심으로 돕고 환대할 때 "진리를 위하여 함께 일하는 자"가 된다.'
    }
  }),
  makeBook({ id: 65, code: 'JUD', wldeh: 'jude', ko: '유다서', abbr: ['유', '유다'], en: 'Jude', testament: 'NT', category: '일반서신', chapters: 1,
    author: '예수의 동생, 야고보의 형제 유다', date: '주후 65~80년경', recipients: '하나님 아버지 안에서 사랑을 얻고 예수 그리스도를 위하여 지키심을 받은 자들',
    theme: '성도에게 단번에 주신 믿음의 도를 힘써 싸우는 영적 수호와 자비의 구원', keyVerse: '유다서 1:3',
    theology: {
      godWill: '하나님의 은혜를 방종으로 왜곡하는 흐름 속에서 단번에 주신 복음을 힘써 지키되, 의심하는 이들을 긍휼히 여기고 붙들어 끝내 영광 앞에 서게 하신다.',
      context: '은혜를 핑계 삼아 도덕적 타락과 분열을 조장하던 거짓 교사들이 공동체 안에 가만히 들어왔던 긴박한 상황이다.',
      biblical: '출애굽과 소돔 등 구약의 경고를 일깨우면서도 마지막은 창대한 영광송(24-25절)으로 마친다.',
      systematic: '전통적 복음의 불변성(단번에 주신 믿음), 하나님의 보존하시는 은혜(성도의 견인), 긍휼과 경계의 목회적 균형을 전한다.',
      historical: '유다서 24~25절의 축도는 전 세계 교회에서 예배를 닫는 가장 장엄한 영광송 중 하나로 사용된다.',
      practical: '가장 거룩한 믿음 위에 자신을 세우며 성령으로 기도하고, 흔들리는 이웃을 불쌍히 여겨 사랑으로 건져내는 균형을 지킨다.'
    }
  }),

  // 예언서 (1)
  makeBook({ id: 66, code: 'REV', wldeh: 'revelation', ko: '요한계시록', abbr: ['계', '요계', '계시'], en: 'Revelation', testament: 'NT', category: '예언서', chapters: 22,
    author: '사도 요한 (밧모 섬 유배 중)', date: '주후 95년경 (도미티아누스 황제 치하)', recipients: '로마 제국의 박해와 타협 유혹에 놓인 소아시아 일곱 교회와 모든 시대의 교회',
    theme: '어린양의 궁극적 승리, 모든 민족의 예배, 새 하늘과 새 땅의 완성', keyVerse: '요한계시록 21:4-5',
    theology: {
      godWill: '겉보기에 제국과 악이 이기는 것 같아도 역사의 보좌에 앉으신 분은 하나님과 죽임 당하신 어린양이시며, 모든 눈물을 닦으시고 만물을 새롭게 하시리라는 최종적 위로와 승리의 약속이다.',
      context: '로마 황제 숭배의 강요와 경제적 압박 속에서, 순교와 신앙적 타협의 갈림길에 선 소아시아 일곱 교회에 보낸 묵시적 서신이다.',
      biblical: '구약의 거의 모든 이미지(창세기의 생명나무, 출애굽의 재앙, 다니엘·에스겔의 환상)가 각 나라와 족속과 백성과 방언에서 나온 큰 무리(7:9)의 어린양 예배로 집대성된다.',
      systematic: '완성된 종말론과 우주적 새 창조, 어린양 기독론과 승리, 악의 패배와 최후 심판, 하나님의 영원한 장막(임마누엘의 최종 완성)을 계시한다.',
      historical: '두려움을 주는 암호책이 아니라, 박해받는 모든 시대의 교회가 "주 예수여 오시옵소서"라고 부르짖으며 끝까지 인내한 최고의 위로와 찬양의 책이다.',
      practical: '각 나라와 족속과 백성과 방언(우즈벡·이란·스리랑카와 모든 민족)이 함께 보좌 앞에서 예배하는 날을 꿈꾸며, 오늘 우리가 만물을 새롭게 하실 주님을 증언하며 산다.'
    }
  })
];

window.BOOK_MAP = Object.fromEntries(window.BIBLE_BOOKS.map(b => [b.id, b]));
window.BOOK_BY_KO = Object.fromEntries(window.BIBLE_BOOKS.map(b => [b.ko, b]));
window.BOOK_BY_CODE = Object.fromEntries(window.BIBLE_BOOKS.map(b => [b.code, b]));

window.getCoreOrder = function(testament) {
  return window.CORE_ORDER_BY_TESTAMENT[testament] || window.CORE_ORDER_BY_TESTAMENT.NT;
};
