/* =====================================================================
   kerygma — Main Application Controller
   ===================================================================== */

(function() {
  const STORAGE_KEYS = {
    settings: 'ck_settings_v1',
    notes: 'ck_notes_v1',
    history: 'ck_history_v1',
    bookmarks: 'ck_bookmarks_v1',
    aiMeditations: 'ck_ai_med_v1',
    qtDays: 'ck_qt_days_v1',
    foreignLangs: 'ck_foreign_langs_v1',
    coreLangs: 'ck_core_langs_v1',
    lastPassage: 'ck_last_passage_v1',
    addedLanguages: 'ck_added_languages_v1'
  };

  function readStore(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }
  function writeStore(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {}
  }

  const ADDITIONAL_MISSION_LANGUAGES = [
    ['es', '스페인어', 'spa'], ['fr', '프랑스어', 'fra'],
    ['de', '독일어', 'deu'], ['pt', '포르투갈어', 'por'],
    ['it', '이탈리아어', 'ita'], ['hi', '힌디어', 'hin'],
    ['bn', '벵골어', 'ben'], ['ur', '우르두어', 'urd'],
    ['tr', '튀르키예어', 'tur'], ['uk', '우크라이나어', 'ukr'],
    ['pl', '폴란드어', 'pol'], ['sw', '스와힐리어', 'swh'],
    ['am', '암하라어', 'amh'], ['te', '텔루구어', 'tel'],
    ['ml', '말라얄람어', 'mal'], ['kn', '칸나다어', 'kan'],
    ['ms', '말레이어', 'zlm'], ['lo', '라오어', 'lao'],
    ['ps', '파슈토어', 'pus'], ['ro', '루마니아어', 'ron'],
    ['nl', '네덜란드어', 'nld'], ['sv', '스웨덴어', 'swe']
  ];
  function registerMissionLanguage(item) {
    const [code, name, iso] = item;
    if (window.LANG_MAP[code]) return;
    const lang = { code, name, nativeName: name, group: 'extra_foreign',
      editionOT: name + ' 성경', editionNT: name + ' 성경',
      dir: ['ur', 'ps'].includes(code) ? 'rtl' : 'ltr',
      ttsLang: code, apiLang: code, bollsPreferred: [], helloaoLangs: [iso] };
    window.LANGUAGES.push(lang);
    window.LANG_MAP[code] = lang;
  }
  const storedLanguages = readStore(STORAGE_KEYS.addedLanguages, []);
  ADDITIONAL_MISSION_LANGUAGES.filter(item => Array.isArray(storedLanguages) && storedLanguages.includes(item[0])).forEach(registerMissionLanguage);

  // Application State
  const state = {
    bookId: 40,       // Default: 마태복음
    chapter: 1,       // Default: 1장
    verse: 1,         // Default: 1절
    endVerse: null,
    view: 'verse',    // 'verse' | 'chapter' | 'book' | 'canon'
    canonFilter: 'all',
    canonSearch: '',
    kakaoSender: '김재진 교수님',
    kakaoMessage: '',
    selectedCore: readStore(STORAGE_KEYS.coreLangs, ['ko', 'he', 'el', 'ar', 'en']),
    selectedForeign: readStore(STORAGE_KEYS.foreignLangs, ['uz', 'fa', 'si']), // 필수 3개국어 기본 선택!
    chapterMultilang: true,
    settings: Object.assign({
      theme: 'light',
      fontScale: 1,
      enableLiveApi: true,
      enableAutoTranslate: true,
      aiApiKey: ''
    }, readStore(STORAGE_KEYS.settings, {})),
    currentVerseTexts: {}, // langCode -> { text, source, edition }
    currentMeditation: null,
    bookSeqLoadedUpTo: 0,
    lastExportRows: [],
    uploadedFileEntries: []
  };

  // DOM helpers
  const $ = id => document.getElementById(id);
  const esc = str => String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  function getBook() {
    return window.BOOK_MAP[state.bookId] || window.BIBLE_BOOKS[39];
  }

  function getOrderedCoreLangs(book) {
    const order = window.getCoreOrder(book.testament);
    return order.filter(code => state.selectedCore.includes(code));
  }

  function getActiveLanguageList(book) {
    const orderedCore = getOrderedCoreLangs(book);
    const foreign = [...new Set(state.selectedForeign)].filter(c => window.LANG_MAP[c] && window.LANG_MAP[c].group !== 'core');
    return [...orderedCore, ...foreign];
  }

  function refKey(bookId = state.bookId, chapter = state.chapter, verse = state.verse) {
    return `${bookId}:${chapter}:${verse}`;
  }

  function toast(msg, timeoutMs = 3400) {
    const el = $('statusToast');
    if (!el) return;
    el.innerHTML = `<span>${esc(msg)}</span><button type="button" class="btn btn-ghost btn-xs" id="btnDismissToast">닫기</button>`;
    el.hidden = false;
    const dismiss = $('btnDismissToast');
    if (dismiss) dismiss.onclick = () => { el.hidden = true; };
    if (timeoutMs > 0) {
      clearTimeout(toast._timer);
      toast._timer = setTimeout(() => { el.hidden = true; }, timeoutMs);
    }
  }

  function applyThemeAndScale() {
    document.documentElement.setAttribute('data-theme', state.settings.theme || 'light');
    document.documentElement.style.setProperty('--scale', String(state.settings.fontScale || 1));
    const icon = state.settings.theme === 'dark' ? '🌙' : state.settings.theme === 'sepia' ? '📜' : '☀️';
    $('themeIcon').textContent = icon;
    document.querySelectorAll('.theme-option').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.setTheme === state.settings.theme);
    });
  }

  function saveSettings() {
    writeStore(STORAGE_KEYS.settings, state.settings);
  }

  // History & Bookmarks
  function pushHistory(bookId, chapter, verse, sender, message) {
    const book = window.BOOK_MAP[bookId];
    if (!book) return;
    const list = readStore(STORAGE_KEYS.history, []);
    const key = `${bookId}:${chapter}:${verse}`;
    const filtered = list.filter(item => item.key !== key);
    filtered.unshift({
      key,
      bookId,
      chapter,
      verse,
      label: window.KakaoParser.formatRef(book, chapter, verse),
      testament: book.testament,
      sender: sender || '',
      message: (message || '').slice(0, 140),
      ts: new Date().toLocaleString('ko-KR')
    });
    writeStore(STORAGE_KEYS.history, filtered.slice(0, 40));
    updateHistoryCountBadge();
  }

  function updateHistoryCountBadge() {
    const list = readStore(STORAGE_KEYS.history, []);
    const badge = $('historyCountBadge');
    if (badge) badge.textContent = list.length ? `(${list.length})` : '';
  }

  function isBookmarked(key) {
    const bms = readStore(STORAGE_KEYS.bookmarks, []);
    return bms.includes(key);
  }

  function toggleBookmark() {
    const key = refKey();
    let bms = readStore(STORAGE_KEYS.bookmarks, []);
    if (bms.includes(key)) {
      bms = bms.filter(k => k !== key);
      toast('북마크에서 해제했습니다.');
    } else {
      bms.unshift(key);
      toast('현재 구절을 북마크에 저장했습니다.');
    }
    writeStore(STORAGE_KEYS.bookmarks, bms);
    renderBookmarkButton();
  }

  function renderBookmarkButton() {
    const btn = $('btnToggleBookmark');
    if (!btn) return;
    const saved = isBookmarked(refKey());
    btn.textContent = saved ? '★ 저장됨' : '☆ 저장';
    btn.style.color = saved ? 'var(--accent)' : '';
  }

  function getQtStreakCount() {
    const days = readStore(STORAGE_KEYS.qtDays, []);
    return Array.isArray(days) ? days.length : 0;
  }

  function markTodayQtComplete() {
    const today = new Date().toISOString().slice(0, 10);
    const days = readStore(STORAGE_KEYS.qtDays, []);
    if (!days.includes(today)) {
      days.push(today);
      writeStore(STORAGE_KEYS.qtDays, days);
    }
    renderSproutBadge();
  }

  function renderSproutBadge() {
    const count = getQtStreakCount();
    const sprout = count >= 30 ? '🌳' : count >= 14 ? '🌿' : count >= 3 ? '🪴' : '🌱';
    const el = $('sproutBadge');
    if (el) el.textContent = `${sprout} 묵상 기록 ${count}일`;
  }

  // Navigation
  function navigateTo(bookId, chapter, verse = 1, view = 'verse', meta = {}) {
    const book = window.BOOK_MAP[bookId];
    if (!book) return;
    const clampedCh = Math.min(Math.max(1, chapter || 1), book.chapters);
    const clampedV = Math.max(1, verse || 1);

    const bookChanged = state.bookId !== bookId;
    state.bookId = bookId;
    state.chapter = clampedCh;
    state.verse = clampedV;
    state.endVerse = meta.endVerse || null;
    state.view = view;
    if (bookChanged) state.bookSeqLoadedUpTo = 0;

    if (meta.fromKakao) {
      state.kakaoSender = meta.sender || '김재진 교수님';
      state.kakaoMessage = meta.message || '';
      if ($('kakaoLastSender')) $('kakaoLastSender').textContent = `최근 수신: ${window.KakaoParser.formatRef(book, clampedCh, clampedV)}`;
      pushHistory(bookId, clampedCh, clampedV, state.kakaoSender, state.kakaoMessage);
    } else if (meta.recordHistory) {
      pushHistory(bookId, clampedCh, clampedV, '', '');
    }

    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function switchView(view) {
    state.view = view;
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const navigationChapters = new Map();
  let verseNavigationBusy = false;

  async function navigationVerseNumbers(bookId, chapter) {
    const key = `${bookId}:${chapter}`;
    if (navigationChapters.has(key)) return navigationChapters.get(key);
    const result = await window.BibleAPI.fetchChapter(bookId, chapter, 'ko', {
      enableLiveApi: state.settings.enableLiveApi
    });
    const numbers = Object.keys(result.verses || {}).map(Number).filter(Number.isInteger).sort((a, b) => a - b);
    if (!numbers.length) throw new Error('본문을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.');
    navigationChapters.set(key, numbers);
    return numbers;
  }

  function updateVerseNavigationButtons() {
    const atStart = state.bookId === 1 && state.chapter === 1 && state.verse === 1;
    const numbers = navigationChapters.get(`${state.bookId}:${state.chapter}`);
    const atEnd = state.bookId === 66 && state.chapter === getBook().chapters
      && numbers && !numbers.some(number => number > state.verse);
    $('btnPrevVerse').disabled = verseNavigationBusy || atStart;
    $('btnNextVerse').disabled = verseNavigationBusy || !!atEnd;
  }

  async function moveVerse(direction) {
    if (verseNavigationBusy) return;
    const snapshot = refKey();
    const originalBook = getBook();
    let bookId = state.bookId, chapter = state.chapter;
    verseNavigationBusy = true;
    updateVerseNavigationButtons();
    try {
      const numbers = await navigationVerseNumbers(bookId, chapter);
      if (refKey() !== snapshot || state.view !== 'verse') return;
      const candidates = numbers.filter(number => direction > 0 ? number > state.verse : number < state.verse);
      let verse = direction > 0 ? candidates[0] : candidates[candidates.length - 1];
      if (verse === undefined) {
        if (direction > 0) {
          if (chapter < originalBook.chapters) chapter++;
          else if (bookId < 66) { bookId++; chapter = 1; }
          else { toast('성경의 마지막 구절입니다.'); return; }
        } else {
          if (chapter > 1) chapter--;
          else if (bookId > 1) { bookId--; chapter = window.BOOK_MAP[bookId].chapters; }
          else return;
        }
        const targetNumbers = await navigationVerseNumbers(bookId, chapter);
        if (refKey() !== snapshot || state.view !== 'verse') return;
        verse = direction > 0 ? targetNumbers[0] : targetNumbers[targetNumbers.length - 1];
      }
      navigateTo(bookId, chapter, verse, 'verse');
    } catch (error) {
      if (refKey() === snapshot && state.view === 'verse') toast(error.message);
    } finally {
      verseNavigationBusy = false;
      updateVerseNavigationButtons();
    }
  }

  // Build theological meditation object (verse seed > AI saved > book-level framework)
  function resolveMeditation(book, chapter, verse) {
    const key = `${book.id}:${chapter}:${verse}`;
    const aiSaved = readStore(STORAGE_KEYS.aiMeditations, {});
    if (aiSaved[key]) {
      return {
        ...aiSaved[key],
        provenance: 'AI 맞춤 심층 해설 (저장됨)',
        isSeeded: false
      };
    }

    if (window.SEED_MEDITATIONS[key]) {
      return {
        ...window.SEED_MEDITATIONS[key],
        provenance: '구절 특화 심층 신학 해설',
        isSeeded: true
      };
    }

    // Dynamic authoritative book-level theological framework
    const refLabel = window.KakaoParser.formatRef(book, chapter, verse);
    const t = book.theology;
    const isOT = book.testament === 'OT';
    return {
      title: `${book.ko}의 중심에서 읽는 ${refLabel}`,
      subtitle: `${book.theme} · 저자: ${book.author}`,
      godWill: `${t.godWill}\n\n[본문 적용 안내] ${refLabel}을 읽을 때에도 "${book.recipients}"에게 말씀하신 이 근본 뜻 안에서, 오늘 ${state.kakaoSender ? state.kakaoSender + '을 통해 ' : ''}내게 주시는 음성을 경청해 보십시오.`,
      context: `[기록 시기] ${book.date}\n[원수신자] ${book.recipients}\n\n${t.context}`,
      biblical: `${t.biblical}\n\n(${isOT ? '구약 본문이므로 히브리어(WLC)와 칠십인역(LXX)을 대조해 신약 성취의 메아리를 살펴보세요.' : '신약 본문이므로 헬라어 원문과 히브리어 역본을 통해 구약 언약의 성취를 함께 살펴보세요.'})`,
      systematic: t.systematic,
      historical: t.historical,
      practical: t.practical,
      wordStudy: [],
      crossRefs: book.keyVerse && book.keyVerse !== refLabel
        ? [{ label: `${book.ko} 핵심 구절 (${book.keyVerse})`, ref: book.keyVerse }]
        : [],
      questions: [
        `${refLabel}이 속한 ${book.ko}의 중심 주제("${book.theme}")와 오늘 나의 삶은 어떻게 만납니까?`,
        `저자(${book.author})를 통해 원수신자(${book.recipients})에게 주신 뜻이 오늘 나의 가정과 다문화 이웃 관계에 요구하는 순종은 무엇입니까?`
      ],
      prayer: `${book.ko}의 말씀을 주신 하나님 아버지, ${refLabel}을 통하여 시대를 넘어 말씀하시는 주의 뜻을 깨닫게 하옵소서. 이 말씀이 지식에 머물지 않고 그리스도 안에서 살아 움직이는 믿음과 이웃 사랑의 순종으로 열매 맺게 하옵소서. 예수 그리스도의 이름으로 기도합니다. 아멘.`,
      provenance: '권별 심층 신학 프레임워크 (설정에서 AI 키 등록 시 절별 실시간 생성 가능)',
      isSeeded: false
    };
  }

  // Rendering: Top Breadcrumb & Scope Tabs
  function renderNav() {
    const book = getBook();
    const unit = book.code === 'PSA' ? '편' : '장';
    const vLabel = state.endVerse && state.endVerse > state.verse
      ? `${state.verse}-${state.endVerse}절`
      : `${state.verse}절`;

    $('tabChapterLabel').textContent = `${state.chapter}${unit} 전체`;
    $('tabBookLabel').textContent = `${book.ko} 전체`;

    document.querySelectorAll('.scope-tab').forEach(btn => {
      const active = btn.dataset.view === state.view;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('.mobile-bottom-nav button[data-view]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === state.view);
    });

    $('breadcrumbNav').innerHTML = `
      <button type="button" class="crumb-btn ${state.view === 'canon' ? 'current' : ''}" data-nav="canon">신·구약 66권</button>
      <span class="crumb-sep">›</span>
      <button type="button" class="crumb-btn" data-nav="canon-${book.testament}">${book.testament === 'OT' ? '구약 39권' : '신약 27권'}</button>
      <span class="crumb-sep">›</span>
      <button type="button" class="crumb-btn ${state.view === 'book' ? 'current' : ''}" data-nav="book">${esc(book.ko)} (${book.chapters}${unit})</button>
      <span class="crumb-sep">›</span>
      <button type="button" class="crumb-btn ${state.view === 'chapter' ? 'current' : ''}" data-nav="chapter">${state.chapter}${unit} 전체</button>
      <span class="crumb-sep">›</span>
      <button type="button" class="crumb-btn ${state.view === 'verse' ? 'current' : ''}" data-nav="verse">${vLabel}</button>
    `;

    $('breadcrumbNav').querySelectorAll('[data-nav]').forEach(el => {
      el.onclick = () => {
        const target = el.dataset.nav;
        if (target === 'canon') switchView('canon');
        else if (target === 'canon-OT') { state.canonFilter = 'OT'; switchView('canon'); }
        else if (target === 'canon-NT') { state.canonFilter = 'NT'; switchView('canon'); }
        else if (target === 'book') switchView('book');
        else if (target === 'chapter') switchView('chapter');
        else if (target === 'verse') switchView('verse');
      };
    });
  }

  // Rendering: Kakao Presets
  function renderKakaoPresets() {
    const wrap = $('kakaoPresets');
    if (!wrap) return;
    wrap.innerHTML = `<span class="muted small">예시 카톡:</span>` +
      window.KAKAO_PRESETS.map((p, idx) =>
        `<button type="button" class="preset-chip ${p.testament === 'OT' ? 'ot-chip' : 'nt-chip'}" data-preset="${idx}">${esc(p.label)}</button>`
      ).join('');

    wrap.querySelectorAll('[data-preset]').forEach(btn => {
      btn.onclick = () => {
        const p = window.KAKAO_PRESETS[parseInt(btn.dataset.preset, 10)];
        handleKakaoTextSubmit(p.message, p.sender);
      };
    });
  }

  // Rendering: Language Selector Chips
  function renderLangSelector() {
    const book = getBook();
    const core = window.getCoreOrder(book.testament);
    const active = getActiveLanguageList(book);
    const choices = [...core, ...active.filter(code => !core.includes(code))];
    $('coreLangChips').innerHTML = choices.map(code => {
      const lang = window.LANG_MAP[code];
      const index = active.indexOf(code);
      return `<button type="button" class="lang-chip ${index >= 0 ? 'selected' : ''}" data-language="${code}" aria-pressed="${index >= 0}">
        ${index >= 0 ? `<span class="order-num">${index + 1}</span>` : ''}
        <span>${esc(lang.name)}</span></button>`;
    }).join('');
    $('extraForeignChips').innerHTML = window.LANGUAGES.filter(lang => lang.group !== 'core').map(lang => {
      const selected = state.selectedForeign.includes(lang.code);
      return `<button type="button" class="lang-chip ${selected ? 'selected' : ''}" data-language="${lang.code}" aria-pressed="${selected}">
        <span>${lang.flag || ''} ${esc(lang.name)}</span></button>`;
    }).join('');
    document.querySelectorAll('[data-language]').forEach(button => {
      button.onclick = () => {
        const code = button.dataset.language;
        const isCore = core.includes(code);
        const key = isCore ? 'selectedCore' : 'selectedForeign';
        if (state[key].includes(code)) {
          if (isCore && state.selectedCore.length === 1) {
            toast('기본 언어는 하나 이상 선택해 주세요.');
            return;
          }
          state[key] = state[key].filter(item => item !== code);
        } else {
          state[key].push(code);
        }
        writeStore(isCore ? STORAGE_KEYS.coreLangs : STORAGE_KEYS.foreignLangs, state[key]);
        renderLangSelector();
        loadAndRenderScriptureStack();
      };
    });
  }

  // Rendering: View 1 — Verse Deep Meditation
  async function renderVerseView(forceRefresh = false) {
    const book = getBook();
    const unit = book.code === 'PSA' ? '편' : '장';
    const refLabel = window.KakaoParser.formatRef(book, state.chapter, state.verse, state.endVerse);

    updateVerseNavigationButtons();
    $('verseHeroTitle').textContent = refLabel;
    $('verseHeroSubtitle').textContent = `${book.en} ${state.chapter}:${state.verse}${state.endVerse ? '-' + state.endVerse : ''} · ${book.category} · ${book.theme}`;
    $('btnExpandChapter').textContent = `${book.ko} ${state.chapter}${unit} 전체 확장 →`;
    $('btnExpandBook').textContent = `${book.ko} 전체(${book.chapters}${unit})`;

    $('passageBadges').innerHTML = `
      <span class="badge ${book.testament === 'OT' ? 'badge-ot' : 'badge-nt'}">${book.testament === 'OT' ? '구약 · 한→히→헬→아→영' : '신약 · 한→헬→히→아→영'}</span>
      <span class="badge">${esc(book.category)}</span>
      <span class="badge badge-primary">저자: ${esc(book.author.split('(')[0].trim())}</span>
      ${state.kakaoMessage ? `<span class="badge badge-kakao">카톡 수신</span>` : ''}
    `;

    if (state.kakaoMessage) {
      $('kakaoMsgBox').hidden = false;
      $('kakaoMsgText').textContent = state.kakaoMessage;
    } else {
      $('kakaoMsgBox').hidden = true;
    }

    // Print header info
    $('printTitle').textContent = refLabel;
    const activeLangNames = getActiveLanguageList(book).map(c => window.LANG_MAP[c].name).join(' · ');
    $('printMeta').textContent = `${book.testament === 'OT' ? '구약' : '신약'} | ${activeLangNames} | 출력일: ${new Date().toLocaleDateString('ko-KR')}`;

    renderBookmarkButton();
    renderLangSelector();
    renderMeditationSection();
    loadNoteForCurrentVerse();
    renderSproutBadge();
    await loadAndRenderScriptureStack(forceRefresh);
  }

  function renderScriptureCardSkeleton(langs) {
    const stack = $('scriptureStack');
    stack.innerHTML = langs.map((code, idx) => {
      const lang = window.LANG_MAP[code];
      const isForeign = lang.group !== 'core';
      const book = getBook();
      const edition = book.testament === 'OT' ? lang.editionOT : lang.editionNT;
      return `
        <article class="scripture-card ${isForeign ? 'is-foreign' : ''} ${code === 'ko' ? 'is-primary-ko' : ''}" id="scard-${code}">
          <div class="scripture-card-head">
            <div class="lang-meta">
              <span class="seq-badge">${idx + 1}</span>
              <span class="lang-name">${lang.flag ? lang.flag + ' ' : ''}${esc(lang.name)}</span>
              <span class="lang-edition" id="sedition-${code}">${esc(edition)}</span>
              <span class="source-tag loading" id="stag-${code}">불러오는 중...</span>
            </div>
            <div class="card-tools no-print">
              <button type="button" class="btn btn-ghost btn-xs" data-tts="${code}" title="Google 번역기에서 원문 듣기 (새 창)">🔊 Google 듣기 ↗</button>
              <button type="button" class="btn btn-ghost btn-xs" data-copy-lang="${code}" title="이 언어 본문 복사">복사</button>
            </div>
          </div>
          <p class="scripture-reference lang-${code}" lang="${code}" dir="${lang.dir}">${esc(window.BibleReferences.format(book, state.chapter, state.verse, code))}</p>
          <div class="scripture-body lang-${code}" dir="${lang.dir}" id="sbody-${code}">
            <span class="scripture-placeholder">본문을 불러오고 있습니다...</span>
          </div>
          <div class="scripture-note" id="snote-${code}" hidden></div>
        </article>`;
    }).join('');
  }

  async function loadAndRenderScriptureStack(forceRefresh = false) {
    const book = getBook();
    const requestSnapshot = refKey();
    const langs = getActiveLanguageList(book);
    state.currentVerseTexts = {};

    renderScriptureCardSkeleton(langs);
    bindScriptureCardButtons();

    // Fetch ko and en first to supply reliable source hints for optional MT fallback
    const hintSources = { ko: null, en: null };

    const koRes = await window.BibleAPI.getVerseText(
      book.id, state.chapter, state.verse, 'ko',
      { ...state.settings, forceRefresh }
    );
    if (refKey() !== requestSnapshot) return;
    if (koRes.text) hintSources.ko = { text: koRes.text, lang: 'ko' };
    state.currentVerseTexts.ko = koRes;
    if (langs.includes('ko')) updateScriptureCard('ko', koRes, book);

    const enRes = await window.BibleAPI.getVerseText(
      book.id, state.chapter, state.verse, 'en',
      { ...state.settings, forceRefresh }
    );
    if (refKey() !== requestSnapshot) return;
    if (enRes.text) hintSources.en = { text: enRes.text, lang: 'en' };
    state.currentVerseTexts.en = enRes;
    if (langs.includes('en')) updateScriptureCard('en', enRes, book);

    const hint = hintSources.en || hintSources.ko;
    const remaining = langs.filter(c => c !== 'ko' && c !== 'en');

    await Promise.all(remaining.map(async code => {
      const res = await window.BibleAPI.getVerseText(
        book.id, state.chapter, state.verse, code,
        { ...state.settings, forceRefresh },
        hint
      );
      if (refKey() !== requestSnapshot) return;
      state.currentVerseTexts[code] = res;
      updateScriptureCard(code, res, book);
    }));

    bindScriptureCardButtons();
  }

  function updateScriptureCard(code, res, book) {
    const body = $(`sbody-${code}`);
    const tag = $(`stag-${code}`);
    const ed = $(`sedition-${code}`);
    const note = $(`snote-${code}`);
    if (!body || !tag) return;

    if (res.edition && ed) ed.textContent = res.edition;

    if (res.text) {
      body.textContent = res.text;
    } else {
      const isNtHeb = code === 'he' && book.testament === 'NT';
      body.innerHTML = `<span class="scripture-placeholder">${
        isNtHeb
          ? '신약 히브리어(델리취 역본 등)는 무료 장별 공개 API에 제한적으로만 제공됩니다. 내장 핵심 구절(마 1:1, 1:21, 1:23, 요 3:16, 롬 8:28, 고전 13:4 등) 외에는 온라인 역본 확인이 필요합니다.'
          : '현재 오프라인 상태이거나 공개 API에서 이 역본의 해당 절을 찾지 못했습니다. 상단 「↻ 본문 새로고침」 또는 설정을 확인해 주세요.'
      }</span>`;
    }

    tag.className = 'source-tag';
    if (res.source === 'local') { tag.textContent = '개역개정 로컬 본문'; tag.classList.add('seed'); }
    else if (res.source === 'seed') { tag.textContent = '내장 본문'; tag.classList.add('seed'); }
    else if (res.source === 'api') { tag.textContent = '실시간 API'; tag.classList.add('api'); }
    else if (res.source === 'mt') {
      tag.textContent = '자동번역(검수 필요)';
      tag.classList.add('mt');
      if (note) {
        note.hidden = false;
        note.textContent = '※ 공개 성경 API에 공식 번역본이 없어 실시간 번역 보조로 제공된 본문입니다. 목회·인쇄 전 원문 대조를 권장합니다.';
      }
    } else {
      tag.textContent = '본문 미확보';
    }
  }

  function bindScriptureCardButtons() {
    document.querySelectorAll('[data-copy-lang]').forEach(btn => {
      btn.onclick = () => {
        const code = btn.dataset.copyLang;
        const item = state.currentVerseTexts[code];
        if (!item || !item.text) { toast('복사할 본문이 없습니다.'); return; }
        const ref = window.BibleReferences.format(getBook(), state.chapter, state.verse, code);
        copyText(`${ref}\n${item.text}`);
      };
    });

    document.querySelectorAll('[data-tts]').forEach(btn => {
      btn.onclick = () => {
        const code = btn.dataset.tts;
        const item = state.currentVerseTexts[code];
        if (!item || !item.text) return;
        const language = code === 'zh' ? 'zh-CN' : code === 'tl' ? 'fil' : code;
        const url = new URL('https://translate.google.com/');
        url.searchParams.set('sl', language);
        url.searchParams.set('tl', code === 'ko' ? 'en' : 'ko');
        url.searchParams.set('text', item.text);
        url.searchParams.set('op', 'translate');
        window.open(url.href, '_blank', 'noopener,noreferrer');
        toast('Google 번역기에서 원문 아래 스피커 버튼을 눌러 주세요.', 4500);
      };
    });
  }

  function renderMeditationSection() {
    const book = getBook();
    const med = resolveMeditation(book, state.chapter, state.verse);
    state.currentMeditation = med;

    $('meditationPassageRef').textContent = window.KakaoParser.formatRef(book, state.chapter, state.verse, state.endVerse);
    $('meditationTitle').textContent = med.title;
    $('meditationProvenance').textContent = med.provenance;

    const axes = [
      { key: 'godWill', icon: '🕊️', en: "God's Will · Author → Recipient", title: '저자를 통해 수신자에게 말씀하시는 하나님의 뜻', featured: true },
      { key: 'context', icon: '🏺', en: 'Historical & Cultural Context', title: '시대적·문화적 배경' },
      { key: 'biblical', icon: '📜', en: 'Biblical Theology', title: '성서신학적 통찰' },
      { key: 'systematic', icon: '🏛️', en: 'Systematic Theology', title: '조직신학적 통찰' },
      { key: 'historical', icon: '⏳', en: 'Historical Theology', title: '역사신학적 조명' },
      { key: 'practical', icon: '🤝', en: 'Practical & Missional Theology', title: '실천신학적 적용' }
    ];

    $('theologyGrid').innerHTML = axes.map(ax => `
      <article class="theology-card ${ax.featured ? 'featured' : ''}" data-axis="${ax.key}">
        <div class="theology-card-head">
          <div class="theology-icon" aria-hidden="true">${ax.icon}</div>
          <div class="theology-label-wrap">
            <span class="theology-en">${ax.en}</span>
            <h3 class="theology-title">${ax.title}</h3>
          </div>
        </div>
        <p class="theology-content">${formatBoldText(med[ax.key] || '')}</p>
      </article>
    `).join('');

    // Word Study
    if (med.wordStudy && med.wordStudy.length) {
      $('wordStudyCard').hidden = false;
      $('wordStudyList').innerHTML = med.wordStudy.map(w => `
        <div class="word-item">
          <div class="word-original ${w.script || ''}">${esc(w.word)}</div>
          <div class="word-translit">${esc(w.translit)}</div>
          <div class="word-meaning">${esc(w.meaning)}</div>
        </div>
      `).join('');
    } else {
      $('wordStudyCard').hidden = true;
    }

    // Cross Refs
    if (med.crossRefs && med.crossRefs.length) {
      $('crossRefCard').hidden = false;
      $('crossRefList').innerHTML = med.crossRefs.map(c =>
        `<button type="button" class="cross-ref-chip" data-xref="${esc(c.ref)}">${esc(c.label)} →</button>`
      ).join('');
      $('crossRefList').querySelectorAll('[data-xref]').forEach(btn => {
        btn.onclick = () => {
          const parsed = window.KakaoParser.parseKakaoMessage(btn.dataset.xref);
          if (parsed.primary) {
            navigateTo(parsed.primary.bookId, parsed.primary.chapter, parsed.primary.verse, 'verse');
          }
        };
      });
    } else {
      $('crossRefCard').hidden = true;
    }

    // Reflection & Prayer
    $('reflectionQuestions').innerHTML = (med.questions || []).map(q => `<li>${esc(q)}</li>`).join('');
    $('prayerBox').textContent = med.prayer || '';
  }

  function formatBoldText(str) {
    return esc(str).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  }

  // Personal QT Note
  function loadNoteForCurrentVerse() {
    const notes = readStore(STORAGE_KEYS.notes, {});
    const val = notes[refKey()] || '';
    $('personalNoteInput').value = val;
    $('noteSavedStatus').textContent = val ? '저장된 묵상 노트 있음' : '자동 저장됨';
  }

  // Optional FastAPI backend integration (auto-enabled when served over http/https)
  state.backend = { available: false, supabaseConfigured: false, llmProviders: [] };

  async function detectBackend() {
    if (!/^https?:$/i.test(window.location.protocol)) return;
    try {
      const res = await fetch('/api/health');
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.status === 'ok') {
        state.backend = {
          available: true,
          supabaseConfigured: !!data.supabase_configured,
          llmProviders: Array.isArray(data.llm_providers_configured) ? data.llm_providers_configured : []
        };
      }
    } catch {}
  }

  async function saveNoteToBackendIfEnabled(verseLabel, text) {
    if (!state.backend.available || !state.backend.supabaseConfigured || !text.trim()) return false;
    try {
      const langNames = state.selectedForeign.map(c => window.LANG_MAP[c] && window.LANG_MAP[c].name).filter(Boolean);
      const res = await fetch('/api/bible/studies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: state.kakaoSender || 'default',
          verse: verseLabel,
          language: langNames.length ? langNames.join(' · ') : '한국어',
          analysis: text.trim(),
          model: 'note'
        })
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  function saveCurrentNote(showToast = false) {
    const notes = readStore(STORAGE_KEYS.notes, {});
    const val = $('personalNoteInput').value;
    if (val.trim()) {
      notes[refKey()] = val;
      if (showToast) markTodayQtComplete();
    } else {
      delete notes[refKey()];
    }
    writeStore(STORAGE_KEYS.notes, notes);
    $('noteSavedStatus').textContent = `저장됨 (${new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })})`;
    if (showToast) {
      const book = getBook();
      const refLabel = window.KakaoParser.formatRef(book, state.chapter, state.verse);
      saveNoteToBackendIfEnabled(refLabel, val).then(synced => {
        toast(synced ? '묵상 노트를 브라우저와 Supabase DB에 저장했습니다.' : '오늘의 묵상 노트가 저장되었습니다.');
      });
    }
  }

  // Rendering: View 2 — Chapter Full View
  async function renderChapterView() {
    const book = getBook();
    const unit = book.code === 'PSA' ? '편' : '장';
    const title = `${book.ko} ${state.chapter}${unit} 전체`;

    $('chapterTitle').textContent = title;
    $('chapterSubtitle').textContent = `${book.en} Chapter ${state.chapter} · ${book.testament === 'OT' ? '구약 (한→히→헬→아→영)' : '신약 (한→헬→히→아→영)'}`;
    $('chapterBadges').innerHTML = `
      <span class="badge ${book.testament === 'OT' ? 'badge-ot' : 'badge-nt'}">${book.testament === 'OT' ? '구약' : '신약'}</span>
      <span class="badge badge-primary">${esc(book.category)}</span>
      <span class="badge">${state.chapter} / ${book.chapters}${unit}</span>
    `;
    $('chkChapterMultilang').checked = state.chapterMultilang;
    $('chapterSelect').innerHTML = Array.from({ length: book.chapters }, (_, i) =>
      `<option value="${i + 1}" ${i + 1 === state.chapter ? 'selected' : ''}>${i + 1}${unit}</option>`
    ).join('');
    $('chapterSelect').onchange = e => navigateTo(book.id, Number(e.target.value), 1, 'chapter');

    const sumKey = `${book.id}:${state.chapter}`;
    $('chapterSummaryBox').textContent = window.SEED_CHAPTER_SUMMARIES[sumKey]
      || `${book.ko}은(는) "${book.theme}"을(를) 다루며, ${book.author}이(가) ${book.recipients}에게 전한 말씀입니다. 각 절을 클릭하면 5개 핵심 언어(자동 순서) + 선택 외국인 언어와 6대 신학 심층 묵상으로 바로 들어갑니다.`;

    $('printTitle').textContent = title;
    $('printMeta').textContent = `${book.testament === 'OT' ? '구약' : '신약'} | 장 전체 출력 | 출력일: ${new Date().toLocaleDateString('ko-KR')}`;

    const container = $('chapterVersesContainer');
    container.innerHTML = `<div class="card"><p class="scripture-placeholder">${title} 본문을 불러오는 중입니다...</p></div>`;

    const snapshot = `${book.id}:${state.chapter}:${state.chapterMultilang}`;
    const koChapter = await window.BibleAPI.fetchChapter(book.id, state.chapter, 'ko', {
      enableLiveApi: state.settings.enableLiveApi
    });
    if (`${state.bookId}:${state.chapter}:${state.chapterMultilang}` !== snapshot) return;

    const verseNums = Object.keys(koChapter.verses || {}).map(Number).sort((a, b) => a - b);
    if (verseNums.length === 0) {
      container.innerHTML = `
        <div class="card">
          <p class="scripture-placeholder">
            현재 오프라인 상태이거나 ${title}의 개역개정 본문을 불러오지 못했습니다.<br />
            (이 컴퓨터의 개역개정 본문 폴더와 로컬 서버 실행 상태를 확인해 주세요.)
          </p>
          <button type="button" class="btn btn-primary-soft btn-sm mt-2" id="btnRetryChapter">↻ 다시 불러오기</button>
        </div>`;
      const retry = $('btnRetryChapter');
      if (retry) retry.onclick = renderChapterView;
      return;
    }

    // Fetch selected languages in parallel for chapter multilang mode
    const activeLangs = state.chapterMultilang
      ? getActiveLanguageList(book).filter(c => c !== 'ko')
      : [];
    const langChapters = {};
    function paintChapter() {
      container.innerHTML = verseNums.map(vNum => {
        const isActive = vNum === state.verse;
        const koText = koChapter.verses[vNum] || '';
        const extraLines = activeLangs.map(code => {
          const lang = window.LANG_MAP[code];
          const chObj = langChapters[code];
          const seedTxt = window.SEED_VERSES[`${book.id}:${state.chapter}:${vNum}`] && window.SEED_VERSES[`${book.id}:${state.chapter}:${vNum}`][code];
          const txt = (chObj && chObj.verses && chObj.verses[vNum]) || seedTxt || '';
          if (!txt) return '';
          return `
            <div class="cv-lang-line">
              <span class="cv-lang-tag">${lang.flag ? lang.flag + ' ' : ''}${esc(lang.name)}</span>
              <span class="cv-lang-text lang-${code}" lang="${code}" dir="${lang.dir}"><strong class="chapter-scripture-reference">${esc(window.BibleReferences.format(book, state.chapter, vNum, code))}</strong>${esc(txt)}</span>
            </div>`;
        }).join('');

        return `
          <article class="chapter-verse-row ${isActive ? 'is-active' : ''}" id="cv-${vNum}">
            <div class="cv-head">
              <span class="cv-num">${state.chapter}:${vNum} ${isActive ? '<span class="badge badge-primary">선택 절</span>' : ''}</span>
              <button type="button" class="btn btn-ghost btn-xs no-print" data-open-verse="${vNum}">이 절 심층 묵상 →</button>
            </div>
            <p class="cv-ko">${esc(koText)}</p>
            ${extraLines ? `<div class="cv-multilang">${extraLines}</div>` : ''}
          </article>`;
      }).join('');

      container.querySelectorAll('[data-open-verse]').forEach(btn => {
        btn.onclick = () => {
          navigateTo(book.id, state.chapter, parseInt(btn.dataset.openVerse, 10), 'verse');
        };
      });

    }
    paintChapter();
    if (activeLangs.length) {
      await Promise.all(activeLangs.map(async code => {
        const result = await window.BibleAPI.fetchChapter(book.id, state.chapter, code, {
          enableLiveApi: state.settings.enableLiveApi
        });
        if (state.view !== 'chapter' || `${state.bookId}:${state.chapter}:${state.chapterMultilang}` !== snapshot) return;
        langChapters[code] = result;
        paintChapter();
      }));
    }
    if (state.view !== 'chapter' || `${state.bookId}:${state.chapter}:${state.chapterMultilang}` !== snapshot) return;

    // Scroll lightly to the highlighted verse
    const targetRow = $(`cv-${state.verse}`);
    if (targetRow && state.verse > 1) {
      setTimeout(() => targetRow.scrollIntoView({ behavior: 'smooth', block: 'center' }), 150);
    }
  }

  // Rendering: View 3 — Book Full View
  function renderBookView() {
    const book = getBook();
    const unit = book.code === 'PSA' ? '편' : '장';
    const orderNames = window.getCoreOrder(book.testament).map(c => window.LANG_MAP[c].name).join(' → ');

    $('bookHeroCard').innerHTML = `
      <div class="passage-hero-top">
        <div class="passage-badges">
          <span class="badge ${book.testament === 'OT' ? 'badge-ot' : 'badge-nt'}">${book.testament === 'OT' ? '구약' : '신약'} · ${esc(book.category)}</span>
          <span class="badge badge-primary">총 ${book.chapters}${unit}</span>
          <span class="badge">${orderNames}</span>
        </div>
        <button type="button" class="btn btn-primary-soft btn-xs no-print" id="btnBookOpenFirstCh">1${unit}부터 읽기 →</button>
      </div>
      <h1 class="passage-title">${esc(book.ko)} 전체 개관</h1>
      <p class="passage-subtitle">${esc(book.en)} · 핵심 주제: ${esc(book.theme)}</p>
      <div class="book-meta-grid">
        <div class="book-meta-item"><div class="book-meta-label">저자</div><div class="book-meta-value">${esc(book.author)}</div></div>
        <div class="book-meta-item"><div class="book-meta-label">기록 시기</div><div class="book-meta-value">${esc(book.date)}</div></div>
        <div class="book-meta-item"><div class="book-meta-label">핵심 구절</div><div class="book-meta-value">${esc(book.keyVerse)}</div></div>
        <div class="book-meta-item"><div class="book-meta-label">원수신자</div><div class="book-meta-value">${esc(book.recipients)}</div></div>
      </div>
    `;

    $('btnBookOpenFirstCh').onclick = () => navigateTo(book.id, 1, 1, 'chapter');

    $('bookChaptersHeading').textContent = `${book.ko} 장 선택 (1 ~ ${book.chapters}${unit})`;
    let cells = '';
    for (let ch = 1; ch <= book.chapters; ch++) {
      const hasSeed = window.SEED_CHAPTERS_KO[book.id] && window.SEED_CHAPTERS_KO[book.id][ch];
      const active = ch === state.chapter;
      cells += `<button type="button" class="chapter-cell ${active ? 'active' : ''} ${hasSeed ? 'has-seed' : ''}" data-ch="${ch}">${ch}${unit}</button>`;
    }
    $('bookChapterGrid').innerHTML = cells;
    $('bookChapterGrid').querySelectorAll('[data-ch]').forEach(btn => {
      btn.onclick = () => navigateTo(book.id, parseInt(btn.dataset.ch, 10), 1, 'chapter');
    });

    const t = book.theology;
    const axes = [
      { key: 'godWill', icon: '🕊️', en: "God's Will", title: `${book.ko}을 통해 말씀하시는 하나님의 뜻`, featured: true },
      { key: 'context', icon: '🏺', en: 'Historical Background', title: '시대적·역사적 배경' },
      { key: 'biblical', icon: '📜', en: 'Biblical Theology', title: '성서신학적 구조와 구속사' },
      { key: 'systematic', icon: '🏛️', en: 'Systematic Theology', title: '조직신학적 핵심 교리' },
      { key: 'historical', icon: '⏳', en: 'Historical Theology', title: '역사신학적 수용과 해석' },
      { key: 'practical', icon: '🤝', en: 'Practical Theology', title: '실천신학적 적용' }
    ];
    $('bookTheologyGrid').innerHTML = axes.map(ax => `
      <article class="theology-card ${ax.featured ? 'featured' : ''}" data-axis="${ax.key}">
        <div class="theology-card-head">
          <div class="theology-icon" aria-hidden="true">${ax.icon}</div>
          <div class="theology-label-wrap">
            <span class="theology-en">${ax.en}</span>
            <h3 class="theology-title">${ax.title}</h3>
          </div>
        </div>
        <p class="theology-content">${esc(t[ax.key])}</p>
      </article>
    `).join('');

    if (state.bookSeqLoadedUpTo === 0) {
      $('bookSequentialContainer').innerHTML = '';
      $('bookLoadMoreWrap').hidden = true;
    }
  }

  async function loadMoreBookChapters(batchSize = 3) {
    const book = getBook();
    const unit = book.code === 'PSA' ? '편' : '장';
    const start = state.bookSeqLoadedUpTo + 1;
    const end = Math.min(book.chapters, start + batchSize - 1);
    if (start > book.chapters) return;

    const wrap = $('bookSequentialContainer');
    const loadingEl = document.createElement('p');
    loadingEl.className = 'scripture-placeholder';
    loadingEl.textContent = `${book.ko} ${start}~${end}${unit} 본문을 불러오는 중...`;
    wrap.appendChild(loadingEl);

    for (let ch = start; ch <= end; ch++) {
      const data = await window.BibleAPI.fetchChapter(book.id, ch, 'ko', {
        enableLiveApi: state.settings.enableLiveApi
      });
      const nums = Object.keys(data.verses || {}).map(Number).sort((a, b) => a - b);
      const block = document.createElement('div');
      block.className = 'seq-chapter-block';
      block.innerHTML = `<h3 class="seq-chapter-title">${esc(book.ko)} ${ch}${unit}</h3>` +
        (nums.length
          ? nums.map(v => `<p class="seq-verse-line"><span class="seq-verse-num" data-jump-ch="${ch}" data-jump-v="${v}">${ch}:${v}</span>${esc(data.verses[v])}</p>`).join('')
          : `<p class="scripture-placeholder">오프라인 상태이거나 이 장의 본문을 불러오지 못했습니다.</p>`);
      wrap.appendChild(block);

      block.querySelectorAll('[data-jump-v]').forEach(el => {
        el.onclick = () => navigateTo(book.id, parseInt(el.dataset.jumpCh, 10), parseInt(el.dataset.jumpV, 10), 'verse');
      });
    }

    loadingEl.remove();
    state.bookSeqLoadedUpTo = end;
    $('bookLoadMoreWrap').hidden = end >= book.chapters;
    $('btnLoadMoreChapters').textContent = `다음 ${Math.min(3, book.chapters - end)}장 더 불러오기 (${end + 1}${unit}~)`;
  }

  // Rendering: View 4 — Full 66-Book Canon
  function renderCanonView() {
    document.querySelectorAll('.filter-chip').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.testament === state.canonFilter);
    });

    const query = state.canonSearch.trim().toLowerCase();
    const container = $('canonGridContainer');
    const testaments = state.canonFilter === 'all' ? ['OT', 'NT'] : [state.canonFilter];

    let html = '';
    testaments.forEach(tKey => {
      const books = window.BIBLE_BOOKS.filter(b => {
        if (b.testament !== tKey) return false;
        if (!query) return true;
        return b.ko.includes(query) || b.en.toLowerCase().includes(query) || (b.abbr || []).some(a => a.includes(query));
      });
      if (!books.length) return;

      // Group by category
      const groups = new Map();
      books.forEach(b => {
        if (!groups.has(b.category)) groups.set(b.category, []);
        groups.get(b.category).push(b);
      });

      html += `
        <section class="canon-testament-block">
          <h2 class="canon-testament-title">
            <span class="badge ${tKey === 'OT' ? 'badge-ot' : 'badge-nt'}">${tKey === 'OT' ? '구약 39권' : '신약 27권'}</span>
            <span>${tKey === 'OT' ? '구약 성경 (개역개정 → 히브리어 → 헬라어 → 아랍어 → 영어)' : '신약 성경 (개역개정 → 헬라어 → 히브리어 → 아랍어 → 영어)'}</span>
          </h2>`;

      groups.forEach((catBooks, catName) => {
        html += `
          <div class="canon-category-group">
            <div class="canon-category-label">${esc(catName)} (${catBooks.length}권)</div>
            <div class="book-grid">
              ${catBooks.map(b => {
                const unit = b.code === 'PSA' ? '편' : '장';
                return `
                  <button type="button" class="book-card ${b.id === state.bookId ? 'is-current' : ''}" data-pick-book="${b.id}">
                    <div class="book-card-top">
                      <span class="book-card-name">${esc(b.ko)}</span>
                      <span class="book-card-ch">${b.chapters}${unit}</span>
                    </div>
                    <span class="book-card-en">${esc(b.en)}</span>
                    <span class="book-card-theme">${esc(b.theme)}</span>
                  </button>`;
              }).join('')}
            </div>
          </div>`;
      });

      html += `</section>`;
    });

    container.innerHTML = html || `<div class="card"><p class="scripture-placeholder">검색 결과가 없습니다.</p></div>`;
    container.querySelectorAll('[data-pick-book]').forEach(btn => {
      btn.onclick = () => {
        const id = parseInt(btn.dataset.pickBook, 10);
        navigateTo(id, 1, 1, 'chapter');
      };
    });
  }

  // Master Render
  function renderAll() {
    writeStore(STORAGE_KEYS.lastPassage, {
      bookId: state.bookId, chapter: state.chapter, verse: state.verse,
      endVerse: state.endVerse, view: state.view
    });
    applyThemeAndScale();
    renderNav();

    $('viewVerse').hidden = state.view !== 'verse';
    $('viewChapter').hidden = state.view !== 'chapter';
    $('viewBook').hidden = state.view !== 'book';
    $('viewCanon').hidden = state.view !== 'canon';

    if (state.view === 'verse') renderVerseView();
    else if (state.view === 'chapter') renderChapterView();
    else if (state.view === 'book') renderBookView();
    else if (state.view === 'canon') renderCanonView();
  }

  // KakaoTalk Input Processing
  function handleKakaoTextSubmit(rawText, overrideSender = '') {
    const text = (rawText || '').trim();
    if (!text) {
      toast('카카오톡 메시지나 성경 구절을 입력해 주세요.');
      return;
    }
    const parsed = window.KakaoParser.parseKakaoMessage(text);
    if (!parsed.primary) {
      toast('성경 구절을 찾지 못했습니다. 예: "마태복음 1장 1절", "창 1:1", "시편 23:1"');
      return;
    }
    const p = parsed.primary;
    const sender = overrideSender || parsed.sender || '김재진 교수님';
    const targetView = p.isChapterOnly ? 'chapter' : 'verse';
    navigateTo(p.bookId, p.chapter, p.verse, targetView, {
      fromKakao: true,
      sender,
      message: text,
      endVerse: p.endVerse
    });
    closeModal('modalKakao');
    toast(`${sender}의 말씀 「${window.KakaoParser.formatRef(p.book, p.chapter, p.isChapterOnly ? null : p.verse, p.endVerse)}」을 열었습니다.`);
  }

  // Clipboard & Export Helpers
  async function copyText(str, showAngel = true) {
    try {
      await navigator.clipboard.writeText(str);
      toast('클립보드에 복사되었습니다.');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = str;
      document.body.appendChild(ta);
      ta.select();
      const copied = document.execCommand('copy');
      ta.remove();
      if (!copied) { toast('복사하지 못했습니다. 나눌 말씀을 직접 선택해 복사해 주세요.'); }
      else toast('클립보드에 복사되었습니다.');
    }
    if (showAngel) openAngel(str);
  }

  function buildExportText(includeMeditation = true, includeNote = true) {
    const book = getBook();
    const ref = window.KakaoParser.formatRef(book, state.chapter, state.verse, state.endVerse);
    const langs = getActiveLanguageList(book);
    const orderLabel = book.testament === 'OT'
      ? '구약 순서: 개역개정 → 히브리어 → 헬라어 → 아랍어 → 영어'
      : '신약 순서: 개역개정 → 헬라어 → 히브리어 → 아랍어 → 영어';

    const lines = [
      `═══ kerygma 다국어 말씀 묵상 ═══`,
      `구절: ${ref} (${book.en})`,
      `${orderLabel}`,
      `발신: ${state.kakaoSender || '직접 선택'}`,
      ``
    ];

    if (state.kakaoMessage) {
      lines.push(`[수신 카톡] ${state.kakaoMessage}`, ``);
    }

    langs.forEach((code, idx) => {
      const lang = window.LANG_MAP[code];
      const item = state.currentVerseTexts[code];
      const tag = item && item.source === 'mt' ? ' [자동번역-검수필요]' : '';
      lines.push(`${idx + 1}. ${lang.name}${tag}`);
      lines.push(window.BibleReferences.format(book, state.chapter, state.verse, code));
      lines.push(item && item.text ? item.text : '(본문 미확보)');
      lines.push('');
    });

    if (includeMeditation && state.currentMeditation) {
      const m = state.currentMeditation;
      lines.push(`─── 6대 신학 심층 묵상: ${m.title} ───`);
      lines.push(`[하나님의 뜻 (저자→수신자)]\n${m.godWill}\n`);
      lines.push(`[시대적·문화적 배경]\n${m.context}\n`);
      lines.push(`[성서신학적 통찰]\n${m.biblical}\n`);
      lines.push(`[조직신학적 통찰]\n${m.systematic}\n`);
      lines.push(`[역사신학적 조명]\n${m.historical}\n`);
      lines.push(`[실천신학적 적용]\n${m.practical}\n`);
      if (m.prayer) lines.push(`[오늘의 기도]\n${m.prayer}\n`);
    }

    if (includeNote) {
      const note = $('personalNoteInput').value.trim();
      if (note) lines.push(`[나의 묵상 노트]\n${note}\n`);
    }

    return lines.join('\n');
  }

  function downloadFile(filename, content, mime = 'text/plain;charset=utf-8') {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function buildStandaloneHtmlExport() {
    const book = getBook();
    const ref = window.KakaoParser.formatRef(book, state.chapter, state.verse, state.endVerse);
    const langs = getActiveLanguageList(book);
    const includeMed = $('chkPrintIncludeMeditation').checked;
    const includeNote = $('chkPrintIncludeNote').checked;
    const note = $('personalNoteInput').value.trim();
    const m = state.currentMeditation;

    const verseBlocks = langs.map((code, idx) => {
      const lang = window.LANG_MAP[code];
      const item = state.currentVerseTexts[code];
      const dir = lang.dir === 'rtl' ? 'rtl' : 'ltr';
      const align = lang.dir === 'rtl' ? 'right' : 'left';
      return `<div style="border:1px solid #ddd;border-left:4px solid ${lang.group === 'core' ? '#2B6A4F' : '#B07D35'};border-radius:10px;padding:12px 16px;margin-bottom:10px;">
        <div style="font-size:12px;color:#555;margin-bottom:4px;"><strong>${idx + 1}. ${esc(lang.name)}</strong> ${item && item.source === 'mt' ? '<em>(자동번역·검수 필요)</em>' : ''}</div>
        <div dir="${dir}" lang="${code}" style="font-weight:700;">${esc(window.BibleReferences.format(book, state.chapter, state.verse, code))}</div>
        <div dir="${dir}" style="font-size:17px;line-height:1.9;text-align:${align};">${esc(item && item.text ? item.text : '(본문 미확보)')}</div>
      </div>`;
    }).join('');

    const medBlock = includeMed && m ? `
      <h2 style="color:#2B6A4F;border-bottom:1px solid #ccc;padding-bottom:6px;margin-top:24px;">${esc(m.title)}</h2>
      <p><strong>하나님의 뜻:</strong><br>${esc(m.godWill).replace(/\n/g, '<br>')}</p>
      <p><strong>시대적 배경:</strong><br>${esc(m.context).replace(/\n/g, '<br>')}</p>
      <p><strong>성서신학적 통찰:</strong><br>${esc(m.biblical).replace(/\n/g, '<br>')}</p>
      <p><strong>조직신학적 통찰:</strong><br>${esc(m.systematic).replace(/\n/g, '<br>')}</p>
      <p><strong>역사신학적 조명:</strong><br>${esc(m.historical).replace(/\n/g, '<br>')}</p>
      <p><strong>실천신학적 적용:</strong><br>${esc(m.practical).replace(/\n/g, '<br>')}</p>
      <blockquote style="background:#f5f2eb;padding:12px;border-left:3px solid #2B6A4F;margin:12px 0;">${esc(m.prayer)}</blockquote>
    ` : '';

    const noteBlock = includeNote && note ? `<h3>나의 묵상 노트</h3><p style="white-space:pre-line;border:1px dashed #ccc;padding:12px;border-radius:8px;">${esc(note)}</p>` : '';

    return `<!DOCTYPE html><html lang="ko"><head><meta charset="UTF-8"><title>${esc(ref)} 다국어 묵상지</title></head>
      <body style="font-family:'Malgun Gothic','Noto Sans KR',sans-serif;max-width:820px;margin:28px auto;padding:0 18px;color:#222;line-height:1.7;">
        <div style="border-bottom:2px solid #2B6A4F;padding-bottom:10px;margin-bottom:18px;">
          <div style="font-size:12px;color:#2B6A4F;font-weight:700;">kerygma 다국어 말씀 묵상지</div>
          <h1 style="margin:4px 0;">${esc(ref)}</h1>
          <div style="font-size:12px;color:#666;">${book.testament === 'OT' ? '구약: 한→히→헬→아→영' : '신약: 한→헬→히→아→영'} · 출력일 ${new Date().toLocaleDateString('ko-KR')}</div>
        </div>
        ${verseBlocks}${medBlock}${noteBlock}
      </body></html>`;
  }

  // State additions for sharing
  state.shareMode = 'compact';

  // Build deep-link URL preserving current passage & selected foreign languages
  function buildShareUrl() {
    const book = getBook();
    const refShort = `${book.ko} ${state.chapter}:${state.verse}`;
    const base = window.location.href.split('?')[0].split('#')[0];
    const params = new URLSearchParams();
    params.set('ref', refShort);
    if (state.view && state.view !== 'verse') params.set('view', state.view);
    if (state.selectedForeign.length) params.set('langs', state.selectedForeign.join(','));
    if (state.kakaoSender) params.set('sender', state.kakaoSender);
    return `${base}?${params.toString()}`;
  }

  function buildShareMessage(mode = 'compact', greeting = '') {
    const book = getBook();
    const ref = window.KakaoParser.formatRef(book, state.chapter, state.verse, state.endVerse);
    const shareUrl = buildShareUrl();
    const greetLine = (greeting || '').trim();
    const orderedCore = getOrderedCoreLangs(book);
    const foreign = [...new Set(state.selectedForeign)].filter(c => window.LANG_MAP[c] && window.LANG_MAP[c].group !== 'core');
    const med = state.currentMeditation;

    if (mode === 'link') {
      return [
        greetLine || `📖 ${ref} 말씀을 함께 나눕니다.`,
        ``,
        `구약/신약 원어 순서와 선택한 외국어·6대 신학 묵상으로 바로 열기:`,
        shareUrl
      ].join('\n');
    }

    if (mode === 'full') {
      const full = buildExportText(true, true);
      return (greetLine ? `${greetLine}\n\n` : '') + full + `\n🔗 함께 보기: ${shareUrl}`;
    }

    if (mode === 'foreign') {
      const lines = [];
      if (greetLine) lines.push(greetLine, '');
      lines.push(`📖 ${ref} (${book.en})`, '');
      if (foreign.length) {
        foreign.forEach(code => {
          const lang = window.LANG_MAP[code];
          const item = state.currentVerseTexts[code];
          const tag = item && item.source === 'mt' ? ' (자동번역)' : '';
          lines.push(`${lang.flag ? lang.flag + ' ' : ''}${lang.name}${tag}`);
          lines.push(window.BibleReferences.format(book, state.chapter, state.verse, code));
          lines.push(item && item.text ? item.text : '(본문 미확보)');
          lines.push('');
        });
      }
      const ko = state.currentVerseTexts.ko;
      if (ko && ko.text) {
        lines.push(`🇰🇷 개역개정`);
        lines.push(ko.text);
        lines.push('');
      }
      const en = state.currentVerseTexts.en;
      if (en && en.text && !foreign.includes('en')) {
        lines.push(`English`);
        lines.push(en.text);
        lines.push('');
      }
      if (med && med.prayer) {
        lines.push(`🙏 ${med.prayer.split('.')[0]}.`);
      }
      return lines.join('\n').trim();
    }

    // Default: 'compact' (간편 카톡 전송)
    const lines = [];
    if (greetLine) lines.push(greetLine, '');
    lines.push(`📖 ${ref} (${book.testament === 'OT' ? '구약 · 한→히→헬→아→영' : '신약 · 한→헬→히→아→영'})`);
    lines.push('');
    const list = [...orderedCore, ...foreign];
    list.forEach((code, idx) => {
      const lang = window.LANG_MAP[code];
      const item = state.currentVerseTexts[code];
      if (!item || !item.text) return;
      const prefix = lang.flag ? `${lang.flag} ` : `${idx + 1}. `;
      const tag = item.source === 'mt' ? ' [자동번역]' : '';
      lines.push(`${prefix}${lang.name}${tag}`);
      lines.push(window.BibleReferences.format(book, state.chapter, state.verse, code));
      lines.push(item.text);
      lines.push('');
    });
    if (med) {
      lines.push(`💡 ${med.title}`);
      if (med.godWill) {
        const firstSentence = med.godWill.replace(/\n+/g, ' ').replace(/([.?!])\s+/g, '$1\n').split('\n')[0];
        if (firstSentence) lines.push(firstSentence);
      }
      if (med.prayer) {
        lines.push('', `🙏 ${med.prayer}`);
      }
    }
    return lines.join('\n').trim();
  }

  function refreshSharePreview() {
    const mode = state.shareMode || 'compact';
    document.querySelectorAll('.share-mode-chip').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.shareMode === mode);
    });
    const greeting = ($('shareGreetingInput') && $('shareGreetingInput').value) || '';
    const ta = $('sharePreviewTextarea');
    if (ta) ta.value = buildShareMessage(mode, greeting);
  }

  function getShareBodyFromModal() {
    const ta = $('sharePreviewTextarea');
    if (ta && ta.value.trim()) return ta.value.trim();
    return buildShareMessage(state.shareMode || 'compact', '');
  }

  // Generate a warm Chowon-style PNG verse card via HTML5 Canvas
  function wrapCanvasText(ctx, text, maxWidth) {
    const words = String(text || '').split(/\s+/);
    const lines = [];
    let current = '';
    words.forEach(w => {
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    });
    if (current) lines.push(current);
    return lines;
  }

  function generateVerseCardPng() {
    const book = getBook();
    const ref = window.KakaoParser.formatRef(book, state.chapter, state.verse, state.endVerse);
    const koText = (state.currentVerseTexts.ko && state.currentVerseTexts.ko.text) || '';
    const foreignCodes = state.selectedForeign.slice(0, 3).filter(c => state.currentVerseTexts[c] && state.currentVerseTexts[c].text);

    const W = 1080;
    const padX = 86;
    const maxW = W - padX * 2;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    // Measure height dynamically so text never clips
    ctx.font = '600 44px "Noto Serif KR", "Malgun Gothic", serif';
    const koLines = wrapCanvasText(ctx, koText, maxW);

    const extraBlocks = foreignCodes.map(code => {
      const lang = window.LANG_MAP[code];
      const txt = state.currentVerseTexts[code].text;
      ctx.font = lang.dir === 'rtl' ? '400 32px "Amiri", "Vazirmatn", serif' : '400 28px "Noto Sans KR", "Noto Sans Sinhala", sans-serif';
      return { lang, lines: wrapCanvasText(ctx, txt, maxW) };
    });

    let H = 300 + koLines.length * 68 + 60;
    extraBlocks.forEach(b => { H += 52 + b.lines.length * 46 + 24; });
    H = Math.max(1080, H + 120);

    canvas.width = W;
    canvas.height = H;

    // Warm Chowon meadow-cream gradient background
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#FBF8F3');
    grad.addColorStop(1, '#EDF3EE');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle border frame
    ctx.strokeStyle = '#C9DACD';
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, W - 72, H - 72);

    // Top accent bar
    ctx.fillStyle = '#2B6A4F';
    ctx.fillRect(padX, 92, 92, 6);

    // Brand kicker
    ctx.textAlign = 'left';
    ctx.direction = 'ltr';
    ctx.fillStyle = '#2B6A4F';
    ctx.font = '700 24px "Noto Sans KR", "Malgun Gothic", sans-serif';
    ctx.fillText('kerygma 말씀 카드', padX, 146);

    // Reference title
    ctx.fillStyle = '#1F2622';
    ctx.font = '700 52px "Noto Serif KR", "Malgun Gothic", serif';
    ctx.fillText(ref, padX, 224);

    // Subtitle
    ctx.fillStyle = '#6A756E';
    ctx.font = '500 23px "Noto Sans KR", "Malgun Gothic", sans-serif';
    ctx.fillText(`${book.en} · ${book.testament === 'OT' ? '구약 (한→히→헬→아→영)' : '신약 (한→헬→히→아→영)'}`, padX, 266);

    // Korean Verse
    let y = 352;
    ctx.fillStyle = '#1F2622';
    ctx.font = '600 44px "Noto Serif KR", "Malgun Gothic", serif';
    koLines.forEach(line => {
      ctx.fillText(line, padX, y);
      y += 68;
    });

    // Divider
    y += 12;
    ctx.strokeStyle = '#D9D1C3';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padX, y);
    ctx.lineTo(W - padX, y);
    ctx.stroke();
    y += 48;

    // Foreign resident languages
    extraBlocks.forEach(({ lang, lines }) => {
      ctx.direction = 'ltr';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#B07D35';
      ctx.font = '700 22px "Noto Sans KR", "Malgun Gothic", sans-serif';
      ctx.fillText(`${lang.name} (${lang.nativeName})`, padX, y);
      y += 44;

      ctx.fillStyle = '#333C37';
      if (lang.dir === 'rtl') {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.font = '400 32px "Amiri", "Vazirmatn", serif';
        lines.forEach(line => {
          ctx.fillText(line, W - padX, y);
          y += 50;
        });
      } else {
        ctx.direction = 'ltr';
        ctx.textAlign = 'left';
        ctx.font = '400 28px "Noto Sans KR", "Noto Sans Sinhala", sans-serif';
        lines.forEach(line => {
          ctx.fillText(line, padX, y);
          y += 46;
        });
      }
      y += 26;
    });

    // Footer
    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#7A857E';
    ctx.font = '500 21px "Noto Sans KR", "Malgun Gothic", sans-serif';
    ctx.fillText(`발신: ${state.kakaoSender || 'kerygma'} · ${new Date().toLocaleDateString('ko-KR')}`, padX, H - 72);

    canvas.toBlob(blob => {
      if (!blob) { toast('이미지 생성에 실패했습니다.'); return; }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${ref.replace(/\s+/g, '_')}_말씀카드.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast('말씀 카드 이미지(PNG)를 저장했습니다. 카톡·SNS 사진으로 바로 보내세요!');
    }, 'image/png');
  }

  function switchShareModalTab(target) {
    document.querySelectorAll('[data-stab]').forEach(t => t.classList.toggle('active', t.dataset.stab === target));
    document.querySelectorAll('.share-tab-pane').forEach(p => { p.hidden = p.id !== `stab-${target}`; });
  }

  // Modal helpers
  function openModal(id, initialTab = '') {
    const el = $(id);
    if (!el) return;
    el.hidden = false;
    if (id === 'modalKakao') {
      renderHistoryList();
      const base = window.location.href.split('?')[0];
      $('exampleDeepLink').textContent = `${base}?ref=마태복음+1:1&sender=김재진+교수님&msg=오늘의+말씀+마태복음+1장+1절`;
    } else if (id === 'modalPrint') {
      const book = getBook();
      const ref = window.KakaoParser.formatRef(book, state.chapter, state.verse, state.endVerse);
      const langNames = getActiveLanguageList(book).map((c, i) => `${i + 1}. ${window.LANG_MAP[c].name}`).join(', ');
      $('exportSummary').innerHTML = `<strong>전달 구절:</strong> ${esc(ref)}<br><strong>포함 언어:</strong> ${esc(langNames)}`;
      switchShareModalTab(initialTab || 'send');
      refreshSharePreview();
    } else if (id === 'modalSettings') {
      $('chkEnableLiveApi').checked = state.settings.enableLiveApi !== false;
      $('chkEnableAutoTranslate').checked = state.settings.enableAutoTranslate !== false;
      $('aiApiKeyInput').value = state.settings.aiApiKey || '';
      applyThemeAndScale();
    }
  }

  function closeModal(id) {
    const el = $(id);
    if (el) el.hidden = true;
  }

  function renderHistoryList() {
    updateHistoryCountBadge();
    const list = readStore(STORAGE_KEYS.history, []);
    const wrap = $('kakaoHistoryList');
    if (!list.length) {
      wrap.innerHTML = `<p class="scripture-placeholder">아직 수신/조회 기록이 없습니다.</p>`;
      return;
    }
    wrap.innerHTML = list.map((item, idx) => `
      <button type="button" class="extracted-item" data-hist="${idx}">
        <div>
          <strong>${esc(item.label)}</strong>
          <span class="badge ${item.testament === 'OT' ? 'badge-ot' : 'badge-nt'}" style="margin-left:6px;">${item.testament === 'OT' ? '구약' : '신약'}</span>
          <div class="extracted-item-meta">${esc(item.sender || '직접 조회')} · ${esc(item.ts || '')}</div>
        </div>
        <span class="muted small">열기 →</span>
      </button>
    `).join('');
    wrap.querySelectorAll('[data-hist]').forEach(btn => {
      btn.onclick = () => {
        const item = list[parseInt(btn.dataset.hist, 10)];
        navigateTo(item.bookId, item.chapter, item.verse, 'verse', {
          fromKakao: !!item.sender,
          sender: item.sender,
          message: item.message
        });
        closeModal('modalKakao');
      };
    });
  }

  function renderUploadedEntries() {
    const filter = ($('senderFilterInput').value || '').trim().toLowerCase();
    const filtered = state.uploadedFileEntries.filter(e =>
      !filter || (e.sender || '').toLowerCase().includes(filter)
    );
    const wrap = $('kakaoExtractedList');
    if (!state.uploadedFileEntries.length) {
      wrap.innerHTML = '';
      return;
    }
    if (!filtered.length) {
      wrap.innerHTML = `<p class="scripture-placeholder">"${esc(filter)}" 필터와 일치하는 성경 구절 메시지가 없습니다. 필터를 비워보세요.</p>`;
      return;
    }
    wrap.innerHTML = filtered.slice(0, 80).map((e, i) => `
      <button type="button" class="extracted-item" data-uentry="${i}">
        <div>
          <strong>${esc(window.KakaoParser.formatRef(e.ref.book, e.ref.chapter, e.ref.isChapterOnly ? null : e.ref.verse, e.ref.endVerse))}</strong>
          <span class="badge ${e.ref.book.testament === 'OT' ? 'badge-ot' : 'badge-nt'}" style="margin-left:6px;">${e.ref.book.testament === 'OT' ? '구약' : '신약'}</span>
          <div class="extracted-item-meta">${esc(e.sender)} · ${esc(e.time)} — ${esc(e.body.slice(0, 60))}</div>
        </div>
        <span class="muted small">묵상 →</span>
      </button>
    `).join('');

    wrap.querySelectorAll('[data-uentry]').forEach(btn => {
      btn.onclick = () => {
        const e = filtered[parseInt(btn.dataset.uentry, 10)];
        navigateTo(e.ref.bookId, e.ref.chapter, e.ref.verse, e.ref.isChapterOnly ? 'chapter' : 'verse', {
          fromKakao: true,
          sender: e.sender,
          message: e.body,
          endVerse: e.ref.endVerse
        });
        closeModal('modalKakao');
      };
    });
  }

  function openAngel(text) {
    if (typeof text === 'string') {
      $('angelShareText').value = text;
      $('angelMessage').textContent = '나눌 말씀이 준비됐어요. 내용을 확인하고 SNS를 선택해 주세요.';
    }
    $('angelPanel').hidden = false;
    $('angelLauncher').setAttribute('aria-expanded', 'true');
  }

  function bindAngel() {
    function closeAngel() {
      $('angelPanel').hidden = true;
      $('angelLauncher').setAttribute('aria-expanded', 'false');
      $('angelLauncher').focus();
    }
    $('angelLauncher').onclick = () => $('angelPanel').hidden ? openAngel() : closeAngel();
    $('angelClose').onclick = closeAngel;
    $('angelPanel').onkeydown = event => { if (event.key === 'Escape') closeAngel(); };
    $('angelChatForm').onsubmit = event => {
      event.preventDefault();
      const question = $('angelChatInput').value.trim();
      if (!question) return;
      $('angelMessage').textContent = /복사|공유|보내|카카오|페이스|인스타|틱톡|threads/i.test(question)
        ? '본문의 복사를 누른 뒤 아래 SNS를 선택하세요. Threads에는 내용이 입력되고, 다른 SNS에는 복사된 말씀을 붙여넣으세요. 휴대폰은 다른 앱 버튼으로 공유할 수 있어요.'
        : '저는 말씀 복사와 SNS 나눔을 안내하는 도우미예요. 성경 해설은 화면의 심층 묵상을 이용해 주세요.';
      $('angelChatInput').value = '';
    };
    document.querySelectorAll('[data-angel-social]').forEach(button => {
      button.onclick = async () => {
        const text = $('angelShareText').value.trim();
        if (!text) { $('angelMessage').textContent = '먼저 본문을 복사하거나 나눌 말씀을 입력해 주세요.'; return; }
        const platform = button.dataset.angelSocial;
        if (platform === 'native') {
          if (navigator.share) {
            try { await navigator.share({ title: 'kerygma 말씀 나눔', text }); }
            catch (error) { if (error.name !== 'AbortError') $('angelMessage').textContent = '기기 공유창을 열지 못했습니다. SNS 버튼으로 복사 후 나눠 주세요.'; }
          } else {
            await copyText(text, false);
            $('angelMessage').textContent = '이 브라우저에서는 기기 공유창이 지원되지 않아 내용을 복사했습니다. 원하는 앱에서 붙여넣어 주세요.';
          }
          return;
        }
        const urls = {
          kakao: 'kakaotalk://', facebook: 'https://www.facebook.com/',
          instagram: 'https://www.instagram.com/', tiktok: 'https://www.tiktok.com/upload',
          threads: 'https://www.threads.net/intent/post?text=' + encodeURIComponent(text)
        };
        // Open during the click gesture so clipboard permission cannot block the popup.
        if (platform === 'kakao') window.location.href = urls.kakao;
        else window.open(urls[platform], '_blank', 'noopener,noreferrer');
        await copyText(text, false);
        $('angelMessage').textContent = platform === 'threads'
          ? 'Threads 작성창에서 내용을 확인하고 게시해 주세요.'
          : '말씀을 복사했어요. 열린 앱이나 사이트에서 붙여넣어 주세요. 카카오톡은 설치된 앱이 있어야 열립니다.';
      };
    });
  }

  function bindMissionLanguageForm() {
    const form = $('missionLanguageForm');
    const input = $('missionLanguageSearch');
    const list = $('missionLanguageOptions');
    let matches = [];
    let active = -1;
    function closeSuggestions() {
      list.hidden = true;
      input.setAttribute('aria-expanded', 'false');
      input.removeAttribute('aria-activedescendant');
    }
    function highlight() {
      Array.from(list.children).forEach((option, index) => {
        option.setAttribute('aria-selected', String(index === active));
      });
      if (active >= 0) input.setAttribute('aria-activedescendant', 'mission-option-' + active);
      else input.removeAttribute('aria-activedescendant');
    }
    function applyLanguage(item) {
      const exists = !!window.LANG_MAP[item[0]];
      registerMissionLanguage(item);
      const added = ADDITIONAL_MISSION_LANGUAGES.filter(item => window.LANG_MAP[item[0]]).map(item => item[0]);
      writeStore(STORAGE_KEYS.addedLanguages, added);
      if (!state.selectedForeign.includes(item[0])) state.selectedForeign.push(item[0]);
      writeStore(STORAGE_KEYS.foreignLangs, state.selectedForeign);
      window.BibleAPI.clearCache();
      renderLangSelector();
      loadAndRenderScriptureStack();
      $('missionLanguageStatus').textContent = item[1] + (exists ? '를 선택했습니다.' : '를 추가했습니다.');
      input.value = '';
      closeSuggestions();
      input.focus();
    }
    function suggest() {
      const query = input.value.trim().toLowerCase();
      matches = query ? ADDITIONAL_MISSION_LANGUAGES.filter(item => item[1].startsWith(query) || item[0].startsWith(query)) : [];
      active = -1;
      list.innerHTML = matches.map((item, index) => `<div role="option" id="mission-option-${index}" aria-selected="false" data-index="${index}">${esc(item[1])}<small>${esc(item[0])}${window.LANG_MAP[item[0]] ? ' · 추가됨' : ''}</small></div>`).join('');
      list.hidden = matches.length === 0;
      input.setAttribute('aria-expanded', String(matches.length > 0));
      input.removeAttribute('aria-activedescendant');
      if (query && !matches.length) $('missionLanguageStatus').textContent = '일치하는 언어가 없습니다.';
      else $('missionLanguageStatus').textContent = '';
    }
    input.oninput = suggest;
    input.onfocus = suggest;
    input.onblur = closeSuggestions;
    list.onmousedown = event => event.preventDefault();
    list.onclick = event => {
      const option = event.target.closest('[data-index]');
      if (option) applyLanguage(matches[Number(option.dataset.index)]);
    };
    input.onkeydown = event => {
      if (event.key === 'Escape') { closeSuggestions(); return; }
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        if (!matches.length) return;
        list.hidden = false;
        input.setAttribute('aria-expanded', 'true');
        active = (active + (event.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length;
        highlight();
        list.children[active].scrollIntoView({ block: 'nearest' });
      }
    };
    $('btnAddMissionLanguage').onclick = () => {
      form.hidden = !form.hidden;
      $('btnAddMissionLanguage').setAttribute('aria-expanded', String(!form.hidden));
      if (!form.hidden) input.focus();
      else closeSuggestions();
    };
    form.onsubmit = event => {
      event.preventDefault();
      if (!list.hidden && matches.length) applyLanguage(matches[active >= 0 ? active : 0]);
    };
  }

  // Event Binding
  function bindEvents() {
    const versionSelect = $('bibleVersionSelect');
    const versionStatus = $('bibleVersionStatus');
    async function checkLocalBible() {
      versionStatus.textContent = '개역개정 본문 연결 확인 중…';
      const data = await window.BibleAPI.fetchChapter(state.bookId, state.chapter, 'ko');
      if (versionSelect.value !== 'NKRV') return;
      versionStatus.textContent = data.source === 'api'
        ? '개역개정 · Logos API 연결됨'
        : data.source === 'local'
          ? '개역개정 · 로컬 본문 사용 중 (API 연결 대기)'
          : '개역개정 · 본문 연결을 확인해 주세요';
    }
    versionSelect.value = 'NKRV';
    checkLocalBible();
    versionSelect.onchange = async () => {
      if (versionSelect.value === 'NKRV') {
        await checkLocalBible();
        renderAll();
      } else {
        versionStatus.textContent = versionSelect.options[versionSelect.selectedIndex].text
          + ' 본문 연결 준비 중 · 현재 본문은 개역개정입니다.';
      }
    };

    $('btnBibleLex').onclick = async () => {
      const button = $('btnBibleLex');
      button.disabled = true;
      try {
        const response = await fetch('/api/local/open-biblelex', { method: 'POST' });
        const data = await response.json();
        if (!response.ok) throw new Error(data.detail || '바이블렉스를 열지 못했습니다.');
        toast('바이블렉스 실행을 요청했습니다.');
      } catch (error) {
        toast(error.message || '이 컴퓨터의 로컬 서버에서 실행해 주세요.', 4500);
      } finally { button.disabled = false; }
    };

    $('btnHomeBrand').onclick = () => switchView('verse');
    $('btnOpenPrint').onclick = () => openModal('modalPrint', 'print');
    $('btnOpenSettings').onclick = () => openModal('modalSettings');

    // Font scale
    $('btnFontDecrease').onclick = () => {
      state.settings.fontScale = Math.max(0.85, Math.round((state.settings.fontScale - 0.08) * 100) / 100);
      saveSettings(); applyThemeAndScale();
    };
    $('btnFontIncrease').onclick = () => {
      state.settings.fontScale = Math.min(1.4, Math.round((state.settings.fontScale + 0.08) * 100) / 100);
      saveSettings(); applyThemeAndScale();
    };

    // Theme cycle
    $('btnCycleTheme').onclick = () => {
      const order = ['light', 'sepia', 'dark'];
      const next = order[(order.indexOf(state.settings.theme) + 1) % order.length];
      state.settings.theme = next;
      saveSettings(); applyThemeAndScale();
    };

    document.querySelectorAll('.theme-option').forEach(btn => {
      btn.onclick = () => {
        state.settings.theme = btn.dataset.setTheme;
        saveSettings(); applyThemeAndScale();
      };
    });

    // Scope Tabs & Mobile Bottom Nav
    document.querySelectorAll('.scope-tab, .mobile-bottom-nav button[data-view]').forEach(btn => {
      btn.onclick = () => switchView(btn.dataset.view);
    });

    // Verse Quick Actions
    $('btnExpandChapter').onclick = () => switchView('chapter');
    $('btnExpandBook').onclick = () => switchView('book');
    $('btnExpandCanon').onclick = () => switchView('canon');
    $('btnChapterToBook').onclick = () => switchView('book');
    $('btnBookToCanon').onclick = () => switchView('canon');

    $('btnPrevVerse').onclick = () => moveVerse(-1);
    $('btnNextVerse').onclick = () => moveVerse(1);
    $('btnToggleBookmark').onclick = toggleBookmark;

    // Chapter nav
    $('btnPrevChapter').onclick = () => {
      if (state.chapter > 1) navigateTo(state.bookId, state.chapter - 1, 1, 'chapter');
    };
    $('btnNextChapter').onclick = () => {
      const book = getBook();
      if (state.chapter < book.chapters) navigateTo(state.bookId, state.chapter + 1, 1, 'chapter');
    };
    $('chkChapterMultilang').onchange = e => {
      state.chapterMultilang = e.target.checked;
      renderChapterView();
    };
    $('btnChapterPrint').onclick = () => window.print();

    // Note autosave
    let noteTimer = null;
    $('personalNoteInput').oninput = () => {
      clearTimeout(noteTimer);
      noteTimer = setTimeout(() => saveCurrentNote(false), 500);
    };
    $('btnSaveNote').onclick = () => saveCurrentNote(true);
    $('btnCopyAll').onclick = () => copyText(buildExportText(true, true));

    // AI Meditation Generator (prefers FastAPI .env LLM provider when running server)
    $('btnGenerateAI').onclick = async () => {
      const backendProvider = state.backend.available && state.backend.llmProviders.length
        ? (state.backend.llmProviders.includes('gemini') ? 'gemini' : (state.backend.llmProviders.includes('openai') ? 'openai' : 'qwen'))
        : null;

      if (!backendProvider && !state.settings.aiApiKey) {
        toast('서버(.env)의 OpenAI/Gemini/Ollama 키 또는 설정(⚙️)의 Gemini API 키를 등록하면 절별 AI 심층 묵상을 생성할 수 있습니다.', 4800);
        openModal('modalSettings');
        return;
      }
      const btn = $('btnGenerateAI');
      const book = getBook();
      const ref = window.KakaoParser.formatRef(book, state.chapter, state.verse);
      const koText = state.currentVerseTexts.ko ? state.currentVerseTexts.ko.text : '';
      btn.disabled = true;
      btn.textContent = '생성 중...';
      try {
        let aiResult;
        if (backendProvider) {
          const resp = await fetch('/api/bible/study', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              verse: ref,
              verse_text: koText,
              selected_languages: state.selectedForeign,
              provider: backendProvider,
              save_to_db: state.backend.supabaseConfigured,
              user_id: state.kakaoSender || 'default'
            })
          });
          if (!resp.ok) {
            const errJson = await resp.json().catch(() => ({}));
            throw new Error(errJson.detail || `HTTP ${resp.status}`);
          }
          const json = await resp.json();
          aiResult = json.theology;
        } else {
          aiResult = await window.BibleAPI.generateAIMeditation(state.settings.aiApiKey, ref, book, koText);
        }
        const saved = readStore(STORAGE_KEYS.aiMeditations, {});
        saved[refKey()] = aiResult;
        writeStore(STORAGE_KEYS.aiMeditations, saved);
        renderMeditationSection();
        toast(backendProvider ? `${ref} 서버 AI(${backendProvider}) 맞춤 심층 묵상을 생성·저장했습니다.` : `${ref} AI 맞춤 심층 묵상을 생성·저장했습니다.`);
      } catch (err) {
        toast(`AI 생성 실패: ${err.message}`);
      } finally {
        btn.disabled = false;
        btn.textContent = '✦ AI 맞춤 심층 묵상 생성';
      }
    };

    // Book sequential preview
    $('btnLoadBookPreview').onclick = () => {
      if (state.bookSeqLoadedUpTo === 0) loadMoreBookChapters(3);
    };
    $('btnLoadMoreChapters').onclick = () => loadMoreBookChapters(3);

    // Canon filter & search
    document.querySelectorAll('.filter-chip').forEach(btn => {
      btn.onclick = () => {
        state.canonFilter = btn.dataset.testament;
        renderCanonView();
      };
    });
    if ($('canonSearchInput')) $('canonSearchInput').oninput = e => {
      state.canonSearch = e.target.value;
      renderCanonView();
    };

    // Modal close buttons & backdrop click
    document.querySelectorAll('[data-close]').forEach(btn => {
      btn.onclick = () => closeModal(btn.dataset.close);
    });
    document.querySelectorAll('.modal-backdrop').forEach(bg => {
      bg.onclick = e => { if (e.target === bg) bg.hidden = true; };
    });

    // Kakao modal tabs
    document.querySelectorAll('.modal-tab').forEach(tab => {
      tab.onclick = () => {
        const target = tab.dataset.ktab;
        document.querySelectorAll('.modal-tab').forEach(t => t.classList.toggle('active', t === tab));
        document.querySelectorAll('.modal-tab-pane').forEach(p => { p.hidden = p.id !== `ktab-${target}`; });
        if (target === 'history') renderHistoryList();
      };
    });

    // Kakao modal textarea live preview
    $('kakaoModalTextarea').oninput = () => {
      const parsed = window.KakaoParser.parseKakaoMessage($('kakaoModalTextarea').value);
      const preview = $('kakaoParsePreview');
      if (parsed.refs.length) {
        preview.hidden = false;
        const labels = parsed.refs.map(r => window.KakaoParser.formatRef(r.book, r.chapter, r.isChapterOnly ? null : r.verse, r.endVerse));
        preview.textContent = `감지된 구절: ${labels.join(', ')} (${parsed.primary.book.testament === 'OT' ? '구약 → 한·히·헬·아·영' : '신약 → 한·헬·히·아·영'})`;
      } else {
        preview.hidden = true;
      }
    };
    $('btnParseKakaoModal').onclick = () => handleKakaoTextSubmit($('kakaoModalTextarea').value);
    $('btnInsertSampleKakao').onclick = () => {
      $('kakaoModalTextarea').value = window.KAKAO_PRESETS[0].message;
      $('kakaoModalTextarea').dispatchEvent(new Event('input'));
    };

    // Kakao .txt upload
    $('kakaoFileInput').onchange = e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        state.uploadedFileEntries = window.KakaoParser.parseKakaoExportFile(String(reader.result || ''), '');
        renderUploadedEntries();
        toast(`대화 파일에서 성경 구절 메시지 ${state.uploadedFileEntries.length}건을 찾았습니다.`);
      };
      reader.readAsText(file, 'utf-8');
    };
    $('senderFilterInput').oninput = renderUploadedEntries;
    $('btnClearHistory').onclick = () => {
      writeStore(STORAGE_KEYS.history, []);
      renderHistoryList();
    };

    // Share / Print Modal Tabs & Direct Send Channels
    document.querySelectorAll('[data-stab]').forEach(tab => {
      tab.onclick = () => switchShareModalTab(tab.dataset.stab);
    });
    document.querySelectorAll('.share-mode-chip').forEach(chip => {
      chip.onclick = () => {
        state.shareMode = chip.dataset.shareMode;
        refreshSharePreview();
      };
    });
    $('shareGreetingInput').oninput = refreshSharePreview;
    $('btnResetSharePreview').onclick = refreshSharePreview;

    $('btnSendNative').onclick = async () => {
      const book = getBook();
      const ref = window.KakaoParser.formatRef(book, state.chapter, state.verse, state.endVerse);
      const body = getShareBodyFromModal();
      if (navigator.share) {
        try {
          await navigator.share({ title: `${ref} 말씀 묵상`, text: body });
          toast('공유를 완료했습니다.');
        } catch (err) {
          if (err && err.name !== 'AbortError') {
            await copyText(body);
          }
        }
      } else {
        await copyText(body);
        toast('이 브라우저에서는 기본 공유 창이 제한되어 텍스트를 복사했습니다. 카톡 등에 바로 붙여넣으세요!');
      }
    };

    $('btnSendKakao').onclick = async () => {
      const body = getShareBodyFromModal();
      await copyText(body);
      toast('카카오톡용 말씀 메시지를 복사했습니다! 대화방에서 붙여넣기(Ctrl+V) 하세요.', 4500);
      // Gently attempt opening KakaoTalk app on mobile devices
      if (/Android|iPhone|iPad/i.test(navigator.userAgent)) {
        window.location.href = 'kakaotalk://';
      }
    };

    $('btnSendTelegram').onclick = () => {
      const body = getShareBodyFromModal();
      const shareUrl = buildShareUrl();
      const url = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(body.slice(0, 1200))}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    };

    $('btnSendWhatsapp').onclick = () => {
      const body = getShareBodyFromModal();
      const url = `https://wa.me/?text=${encodeURIComponent(body.slice(0, 1600))}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    };

    $('btnSendSms').onclick = () => {
      const body = getShareBodyFromModal();
      const sep = /iPhone|iPad/i.test(navigator.userAgent) ? '&' : '?';
      window.location.href = `sms:${sep}body=${encodeURIComponent(body.slice(0, 1000))}`;
    };

    $('btnSendEmail').onclick = () => {
      const book = getBook();
      const ref = window.KakaoParser.formatRef(book, state.chapter, state.verse, state.endVerse);
      const body = getShareBodyFromModal();
      window.location.href = `mailto:?subject=${encodeURIComponent(`[말씀 묵상] ${ref}`)}&body=${encodeURIComponent(body)}`;
    };

    $('btnCopyShareLink').onclick = () => {
      copyText(buildShareUrl());
    };

    $('btnDownloadCardPng').onclick = generateVerseCardPng;

    // Print / Export Modal
    $('btnDoPrint').onclick = () => {
      document.body.classList.toggle('print-hide-meditation', !$('chkPrintIncludeMeditation').checked);
      document.body.classList.toggle('print-hide-note', !$('chkPrintIncludeNote').checked);
      closeModal('modalPrint');
      setTimeout(() => window.print(), 120);
    };
    $('btnCopyFormatted').onclick = () => {
      copyText(buildExportText($('chkPrintIncludeMeditation').checked, $('chkPrintIncludeNote').checked));
    };
    $('btnDownloadTxt').onclick = () => {
      const ref = window.KakaoParser.formatRef(getBook(), state.chapter, state.verse).replace(/\s+/g, '_');
      downloadFile(`${ref}_다국어묵상.txt`, buildExportText($('chkPrintIncludeMeditation').checked, $('chkPrintIncludeNote').checked));
    };
    $('btnDownloadHtml').onclick = () => {
      const ref = window.KakaoParser.formatRef(getBook(), state.chapter, state.verse).replace(/\s+/g, '_');
      downloadFile(`${ref}_다국어묵상.html`, buildStandaloneHtmlExport(), 'text/html;charset=utf-8');
    };

    // Settings Modal
    $('btnSaveSettings').onclick = () => {
      state.settings.enableLiveApi = $('chkEnableLiveApi').checked;
      state.settings.enableAutoTranslate = $('chkEnableAutoTranslate').checked;
      state.settings.aiApiKey = $('aiApiKeyInput').value.trim();
      saveSettings();
      closeModal('modalSettings');
      toast('설정을 저장했습니다.');
      if (state.view === 'verse') renderVerseView();
    };
    $('btnClearCache').onclick = () => {
      window.BibleAPI.clearCache();
      toast('저장된 온라인 성경 캐시를 비웠습니다.');
    };

    // Escape closes modals
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop').forEach(m => { m.hidden = true; });
      }
    });
  }

  // Initialization
  function init() {
    const savedPassage = readStore(STORAGE_KEYS.lastPassage, null);
    if (savedPassage && window.BOOK_MAP[savedPassage.bookId]) {
      const book = window.BOOK_MAP[savedPassage.bookId];
      if (Number.isInteger(savedPassage.chapter) && savedPassage.chapter >= 1 && savedPassage.chapter <= book.chapters
          && Number.isInteger(savedPassage.verse) && savedPassage.verse >= 1) {
        state.bookId = book.id;
        state.chapter = savedPassage.chapter;
        state.verse = savedPassage.verse;
        state.endVerse = Number.isInteger(savedPassage.endVerse) && savedPassage.endVerse >= state.verse ? savedPassage.endVerse : null;
        state.view = ['verse', 'chapter', 'book', 'canon'].includes(savedPassage.view) ? savedPassage.view : 'verse';
      }
    }
    renderKakaoPresets();
    bindEvents();
    bindAngel();
    bindMissionLanguageForm();
    updateHistoryCountBadge();
    detectBackend();

    // Check URL deep link (?ref=...&msg=...&sender=...&langs=...&view=...)
    const deep = window.KakaoParser.parseUrlParams();
    if (deep && deep.primary) {
      if (Array.isArray(deep.langs) && deep.langs.length) {
        const validForeign = deep.langs.filter(c => window.LANG_MAP[c] && window.LANG_MAP[c].group !== 'core');
        if (validForeign.length) {
          state.selectedForeign = validForeign;
        }
      }
      const targetView = deep.view || (deep.primary.isChapterOnly ? 'chapter' : 'verse');
      navigateTo(deep.primary.bookId, deep.primary.chapter, deep.primary.verse, targetView, {
        fromKakao: true,
        sender: deep.sender || '김재진 교수님',
        message: deep.raw || '',
        endVerse: deep.primary.endVerse
      });
    } else {
      // Seed default history entry on first visit
      const hist = readStore(STORAGE_KEYS.history, []);
      if (!hist.length) {
        pushHistory(40, 1, 1, '김재진 교수님', window.KAKAO_PRESETS[0].message);
      }
      renderAll();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
