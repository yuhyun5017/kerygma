/* =====================================================================
   kerygma — 다중 공개 성경 API & 캐시 엔진
   1순위: 내장 핵심 본문 (오프라인 즉시 표시)
   2순위: localStorage 캐시
   3순위: bolls.life / bible.helloao.org 실시간 API 자동 탐색
   4순위: (외국인 언어 미지원 절) MyMemory 공개 번역 API 보조 + 배지 투명 표기
   ===================================================================== */

(function() {
  const CACHE_PREFIX = 'ck_ch_v1_';
  const CATALOG_CACHE_KEY = 'ck_catalog_v2';
  const CATALOG_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

  let bollsMap = null;   // langCode -> [{ short_name, full_name, dir }]
  let helloaoMap = null; // langCode -> [{ id, name, englishName }]
  let catalogPromise = null;
  const inflightChapters = new Map();

  function cleanHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/<(s|strong)\b[^>]*>\s*[GH]?\d+\s*<\/\1>/gi, '')
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<sup[^>]*>.*?<\/sup>/gi, '')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ')
      .trim();
  }

  function isLanguageTextValid(code, text) {
    if (code !== 'fa') return true;
    const letters = Array.from(text).filter(c => /\p{L}/u.test(c));
    const persianScript = letters.filter(c => /\p{Script=Arabic}/u.test(c));
    return letters.length > 0 && persianScript.length / letters.length > 0.8;
  }

  function safeGetJson(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function safeSetJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // Storage quota full — silently ignore
    }
  }

  function clearCache() {
    try {
      Object.keys(localStorage).forEach(k => {
        if (k.startsWith(CACHE_PREFIX) || k === CATALOG_CACHE_KEY) {
          localStorage.removeItem(k);
        }
      });
    } catch {}
    bollsMap = null;
    helloaoMap = null;
    catalogPromise = null;
  }

  async function fetchWithTimeout(url, timeoutMs = 8000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * Discover available translation slugs from bolls.life & bible.helloao.org
   */
  async function ensureCatalogs() {
    if (bollsMap && helloaoMap) return;
    if (catalogPromise) return catalogPromise;

    const cached = safeGetJson(CATALOG_CACHE_KEY);
    if (cached && Date.now() - (cached.ts || 0) < CATALOG_TTL_MS) {
      bollsMap = cached.bollsMap || {};
      helloaoMap = cached.helloaoMap || {};
      return;
    }

    catalogPromise = (async () => {
      const nextBolls = {};
      const nextHello = {};

      // 1) bolls.life catalog
      try {
        const langs = await fetchWithTimeout('https://bolls.life/static/bolls/app/views/languages.json', 9000);
        if (Array.isArray(langs)) {
          langs.forEach(group => {
            const gName = (group.language || '').toLowerCase();
            const translations = group.translations || [];
            window.LANGUAGES.forEach(lang => {
              const hit = translations.filter(t => {
                const sn = (t.short_name || '').toUpperCase();
                if (lang.code === 'fa') return /^(persian|farsi)(?:\s|$|[（(])/i.test(gName.trim());
                if (lang.bollsPreferred.includes(sn)) return true;
                if (lang.code === 'ko' && gName.includes('korean')) return true;
                if (lang.code === 'uz' && gName.includes('uzbek')) return true;
                if (lang.code === 'fa' && (gName.includes('persian') || gName.includes('farsi'))) return true;
                if (lang.code === 'si' && (gName.includes('sinhala') || gName.includes('sinhalese'))) return true;
                if (lang.code === 'ta' && gName.includes('tamil')) return true;
                if (lang.code === 'ar' && gName.includes('arabic')) return true;
                if (lang.code === 'he' && gName.includes('hebrew')) return true;
                if (lang.code === 'el' && gName.includes('greek')) return true;
                if (lang.code === 'vi' && gName.includes('vietnam')) return true;
                if (lang.code === 'th' && gName.includes('thai')) return true;
                if (lang.code === 'mn' && gName.includes('mongol')) return true;
                if (lang.code === 'tl' && (gName.includes('tagalog') || gName.includes('filipino'))) return true;
                if (lang.code === 'id' && gName.includes('indones')) return true;
                if (lang.code === 'ne' && gName.includes('nepal')) return true;
                if (lang.code === 'km' && (gName.includes('khmer') || gName.includes('cambod'))) return true;
                if (lang.code === 'my' && (gName.includes('burm') || gName.includes('myanmar'))) return true;
                if (lang.code === 'zh' && gName.includes('chinese')) return true;
                if (lang.code === 'ru' && gName.includes('russian')) return true;
                if (lang.code === 'ja' && gName.includes('japan')) return true;
                if (lang.code === 'en' && gName.includes('english')) return true;
                return false;
              });
              if (hit.length) {
                if (!nextBolls[lang.code]) nextBolls[lang.code] = [];
                hit.forEach(item => {
                  if (!nextBolls[lang.code].some(x => x.short_name === item.short_name)) {
                    nextBolls[lang.code].push(item);
                  }
                });
              }
            });
          });
        }
      } catch {
        // Offline or blocked — keep fallback preferred codes
      }

      // 2) bible.helloao.org catalog
      try {
        const data = await fetchWithTimeout('https://bible.helloao.org/api/available_translations.json', 9000);
        const list = data && Array.isArray(data.translations) ? data.translations : [];
        list.forEach(t => {
          const iso = (t.language || '').toLowerCase();
          window.LANGUAGES.forEach(lang => {
            if (lang.helloaoLangs.includes(iso)) {
              if (!nextHello[lang.code]) nextHello[lang.code] = [];
              nextHello[lang.code].push({
                id: t.id,
                name: t.name || t.englishName || t.id,
                englishName: t.englishName || t.id
              });
            }
          });
        });
      } catch {
        // Offline or blocked
      }

      bollsMap = nextBolls;
      helloaoMap = nextHello;
      if (Object.keys(nextBolls).length || Object.keys(nextHello).length) {
        safeSetJson(CATALOG_CACHE_KEY, { ts: Date.now(), bollsMap, helloaoMap });
      }
    })();

    return catalogPromise;
  }

  function rankBollsCandidates(langCode, testament) {
    const lang = window.LANG_MAP[langCode];
    if (!lang) return [];
    const discovered = (bollsMap && bollsMap[langCode]) || [];
    const names = [];

    // Testament-aware priorities for original languages
    let preferred = [...lang.bollsPreferred];
    if (langCode === 'el') {
      preferred = testament === 'OT'
        ? ['LXX', 'SEPT', 'GRCBRENT']
        : ['TR', 'SBLGNT', 'TISCH', 'WH', 'NTGT', 'BYZ'];
    } else if (langCode === 'he') {
      preferred = testament === 'OT'
        ? ['WLC', 'OSHB', 'DHNT']
        : ['DHNT', 'HNT', 'HEB', 'MODHEB', 'DEL'];
    }

    // Persian must come from a language-verified catalog, never guessed codes.
    if (langCode === 'fa') return discovered.slice().sort((a, b) => {
      const rank = item => { const i = preferred.indexOf(item.short_name.toUpperCase()); return i < 0 ? preferred.length : i; };
      return rank(a) - rank(b);
    }).slice(0, 4);

    preferred.forEach(p => names.push({ short_name: p, full_name: p }));
    discovered.forEach(d => {
      const sn = (d.short_name || '').toUpperCase();
      // Skip OT-only WLC for NT, skip NT-only TR for OT
      if (langCode === 'he' && testament === 'NT' && (sn === 'WLC' || sn === 'OSHB')) return;
      if (langCode === 'el' && testament === 'OT' && ['TR', 'SBLGNT', 'TISCH', 'WH', 'BYZ'].includes(sn)) return;
      if (langCode === 'el' && testament === 'NT' && ['LXX', 'SEPT'].includes(sn)) return;
      if (!names.some(x => x.short_name.toUpperCase() === sn)) {
        names.push(d);
      }
    });

    return names.slice(0, 4);
  }

  function rankHelloaoCandidates(langCode, testament) {
    const discovered = (helloaoMap && helloaoMap[langCode]) || [];
    let list = [...discovered];
    if (langCode === 'en') {
      const bsb = list.find(x => x.id === 'BSB');
      const web = list.find(x => x.id === 'eng_web' || x.id === 'WEB');
      const kjv = list.find(x => x.id === 'eng_kjv' || x.id === 'KJV');
      const prioritized = [kjv, bsb, web].filter(Boolean);
      list = [...prioritized, ...list.filter(x => !prioritized.includes(x))];
    }
    if (langCode === 'ko') {
      const krv = list.find(x => /krv|개역한글/i.test(x.id + ' ' + x.name + ' ' + x.englishName));
      if (krv) list = [krv, ...list.filter(x => x !== krv)];
    }
    if (langCode === 'he' && testament === 'NT') {
      list = list.filter(x => !/wlc|oshb|masor/i.test(x.id + ' ' + x.englishName));
    }
    return list.slice(0, 3);
  }

  function parseHelloaoChapter(json) {
    const verses = {};
    const content = json && json.chapter && Array.isArray(json.chapter.content) ? json.chapter.content : [];
    content.forEach(item => {
      if (item.type === 'verse' && item.number && Array.isArray(item.content)) {
        const text = item.content
          .map(part => {
            if (typeof part === 'string') return part;
            if (part && typeof part.text === 'string') return part.text;
            return '';
          })
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim();
        if (text) verses[item.number] = cleanHtml(text);
      }
    });
    return verses;
  }

  /**
   * Fetch a whole chapter in a specific language.
   * Returns { verses: { [num]: text }, source: 'seed'|'api'|'cache'|'missing', edition: string }
   */
  function cleanEnglishText(text) {
    return cleanHtml(text).replace(/([A-Za-z])(?:[GH]?\d+)(?=[^A-Za-z0-9]|$)/g, '$1');
  }

  async function fetchChapter(bookId, chapter, langCode, options = {}) {
    const result = await fetchChapterRaw(bookId, chapter, langCode, options);
    if (langCode !== 'en' || !result.verses) return result;
    return { ...result, verses: Object.fromEntries(
      Object.entries(result.verses).map(([verse, text]) => [verse, cleanEnglishText(text)])
    ) };
  }

  async function fetchChapterRaw(bookId, chapter, langCode, options = {}) {
    const book = window.BOOK_MAP[bookId];
    if (!book) return { verses: {}, source: 'missing', edition: '' };
    const { forceRefresh = false, enableLiveApi = true } = options;

    if (langCode === 'ko') {
      try {
        return await fetchWithTimeout(`/api/bible/korean/${bookId}/${chapter}`, 8000);
      } catch {
        return { verses: {}, source: 'missing', edition: '개역개정 (본문 연결 확인 필요)' };
      }
    }

    // 1. Seeded Korean full chapter check
    if (langCode === 'ko' && window.SEED_CHAPTERS_KO[bookId] && window.SEED_CHAPTERS_KO[bookId][chapter] && !forceRefresh) {
      return {
        verses: { ...window.SEED_CHAPTERS_KO[bookId][chapter] },
        source: 'seed',
        edition: '1961 개역한글판 (내장 본문)'
      };
    }

    // 2. LocalStorage cache
    const cacheKey = `${CACHE_PREFIX}${langCode === 'fa' ? 'fa_verified_v2' : langCode}_${bookId}_${chapter}`;
    if (!forceRefresh) {
      const cached = safeGetJson(cacheKey);
      if (cached && cached.verses && Object.keys(cached.verses).length > 0) {
        return { ...cached, source: cached.source === 'seed' ? 'seed' : 'cache' };
      }
    }

    if (!enableLiveApi) {
      return buildSeedFallbackChapter(bookId, chapter, langCode);
    }

    // Deduplicate concurrent fetches
    const reqKey = `${cacheKey}_${forceRefresh ? 'r' : 'n'}`;
    if (inflightChapters.has(reqKey)) return inflightChapters.get(reqKey);

    const promise = (async () => {
      await ensureCatalogs();

      // 3. Try bolls.life first
      const bollsCandidates = rankBollsCandidates(langCode, book.testament);
      for (const cand of bollsCandidates) {
        try {
          const url = `https://bolls.life/get-text/${encodeURIComponent(cand.short_name)}/${bookId}/${chapter}/`;
          const arr = await fetchWithTimeout(url, 7500);
          if (Array.isArray(arr) && arr.length > 0) {
            const verses = {};
            arr.forEach(item => {
              const v = item.verse;
              const t = cleanHtml(item.text);
              if (v && t) verses[v] = t;
            });
            if (Object.keys(verses).length > 0 && isLanguageTextValid(langCode, Object.values(verses).join(' '))) {
              const result = {
                verses,
                source: 'api',
                edition: cand.full_name ? `${cand.full_name} (${cand.short_name})` : cand.short_name
              };
              safeSetJson(cacheKey, result);
              return result;
            }
          }
        } catch {
          // Try next candidate
        }
      }

      // 4. Try bible.helloao.org
      const helloCandidates = rankHelloaoCandidates(langCode, book.testament);
      for (const cand of helloCandidates) {
        try {
          const url = `https://bible.helloao.org/api/${encodeURIComponent(cand.id)}/${book.code}/${chapter}.json`;
          const json = await fetchWithTimeout(url, 7500);
          const verses = parseHelloaoChapter(json);
          if (Object.keys(verses).length > 0 && isLanguageTextValid(langCode, Object.values(verses).join(' '))) {
            const result = {
              verses,
              source: 'api',
              edition: `${cand.englishName || cand.name} (${cand.id})`
            };
            safeSetJson(cacheKey, result);
            return result;
          }
        } catch {
          // Try next candidate
        }
      }

      // 5. Try wldeh/bible-api for English KJV or Korean fallback
      if (langCode === 'en') {
        try {
          const url = `https://cdn.jsdelivr.net/gh/wldeh/bible-api/bibles/en-kjv/books/${book.wldeh}/chapters/${chapter}.json`;
          const json = await fetchWithTimeout(url, 7500);
          if (json && Array.isArray(json.data) && json.data.length > 0) {
            const verses = {};
            json.data.forEach(item => {
              if (item.verse && item.text) verses[parseInt(item.verse, 10)] = cleanHtml(item.text);
            });
            if (Object.keys(verses).length > 0 && isLanguageTextValid(langCode, Object.values(verses).join(' '))) {
              const result = { verses, source: 'api', edition: 'KJV (wldeh/bible-api)' };
              safeSetJson(cacheKey, result);
              return result;
            }
          }
        } catch {}
      }

      // 6. Fallback to any seeded single verses in this chapter
      return buildSeedFallbackChapter(bookId, chapter, langCode);
    })();

    inflightChapters.set(reqKey, promise);
    try {
      return await promise;
    } finally {
      inflightChapters.delete(reqKey);
    }
  }

  function buildSeedFallbackChapter(bookId, chapter, langCode) {
    const verses = {};
    const prefix = `${bookId}:${chapter}:`;
    Object.entries(window.SEED_VERSES).forEach(([key, map]) => {
      if (key.startsWith(prefix) && map[langCode]) {
        const vNum = parseInt(key.split(':')[2], 10);
        verses[vNum] = map[langCode];
      }
    });
    if (Object.keys(verses).length > 0) {
      const lang = window.LANG_MAP[langCode];
      const book = window.BOOK_MAP[bookId];
      return {
        verses,
        source: 'seed',
        edition: book.testament === 'OT' ? lang.editionOT : lang.editionNT
      };
    }
    return { verses: {}, source: 'missing', edition: '' };
  }

  /**
   * Optional machine translation fallback for foreign resident languages
   * when no official Bible API translation is returned for a specific verse.
   */
  async function translateVerseFallback(sourceText, sourceLang, targetLangCode) {
    if (!sourceText || !targetLangCode) return null;
    const lang = window.LANG_MAP[targetLangCode];
    const target = lang ? lang.apiLang : targetLangCode;
    const cacheKey = `${CACHE_PREFIX}mt_${sourceLang}_${target}_${sourceText.slice(0, 48)}`;
    const cached = safeGetJson(cacheKey);
    if (cached && cached.text) return cached;

    try {
      const q = encodeURIComponent(sourceText.slice(0, 450));
      const url = `https://api.mymemory.translated.net/get?q=${q}&langpair=${encodeURIComponent(sourceLang)}|${encodeURIComponent(target)}`;
      const json = await fetchWithTimeout(url, 7000);
      const translated = json && json.responseData && json.responseData.translatedText;
      if (translated && !/MYMEMORY WARNING|INVALID/i.test(translated)) {
        const result = { text: cleanHtml(translated), source: 'mt', edition: `자동번역 보조 (${sourceLang}→${target})` };
        safeSetJson(cacheKey, result);
        return result;
      }
    } catch {}
    return null;
  }

  /**
   * Fetch a single verse cleanly, merging seeded data > live API > optional MT
   */
  async function getVerseText(bookId, chapter, verse, langCode, settings = {}, hintSourceText = null) {
    const book = window.BOOK_MAP[bookId];
    const lang = window.LANG_MAP[langCode];
    const seedKey = `${bookId}:${chapter}:${verse}`;
    const rawSeedText = window.SEED_VERSES[seedKey] && window.SEED_VERSES[seedKey][langCode];
    const seedText = rawSeedText && langCode === 'en' ? cleanEnglishText(rawSeedText) : rawSeedText;
    const defaultEdition = book.testament === 'OT' ? lang.editionOT : lang.editionNT;

    // Prefer seed immediately unless forceRefresh is explicitly requested
    if (langCode !== 'ko' && seedText && !settings.forceRefresh) {
      return { text: seedText, source: 'seed', edition: defaultEdition };
    }

    // Try chapter fetch (from local seed chapter, cache, or live API)
    const chData = await fetchChapter(bookId, chapter, langCode, {
      forceRefresh: !!settings.forceRefresh,
      enableLiveApi: settings.enableLiveApi !== false
    });
    if (chData.verses && chData.verses[verse]) {
      return {
        text: chData.verses[verse],
        source: chData.source === 'cache' ? 'api' : chData.source,
        edition: chData.edition || defaultEdition
      };
    }

    // Fallback to seed if forceRefresh failed
    if (langCode !== 'ko' && seedText) {
      return { text: seedText, source: 'seed', edition: defaultEdition };
    }

    // Optional MT fallback ONLY for foreign languages (never fake Hebrew/Greek ancient manuscripts!)
    if (
      settings.enableAutoTranslate !== false &&
      hintSourceText &&
      hintSourceText.text &&
      !['he', 'el', 'ko', 'fa'].includes(langCode)
    ) {
      const mt = await translateVerseFallback(hintSourceText.text, hintSourceText.lang, langCode);
      if (mt) return mt;
    }

    return {
      text: '',
      source: 'missing',
      edition: defaultEdition
    };
  }

  /**
   * Optional Gemini API call for deep verse-specific 6-axis theological meditation
   */
  async function generateAIMeditation(apiKey, refLabel, book, verseKoText) {
    if (!apiKey) throw new Error('API 키가 설정되지 않았습니다.');
    const prompt = `당신은 개혁주의·성경신학·조직신학·역사신학·실천신학에 정통한 신학 교수(히브리적 성경 이해와 예수 그리스도의 부활 중심)입니다.
아래 성경 구절에 대해 깊이 있고 따뜻하며 정확하게 한국어로 묵상 해설을 작성하고, 반드시 순수 JSON 형식으로만 응답하세요.

구절: ${refLabel} (${book.testament === 'OT' ? '구약' : '신약'} · ${book.category} · 저자: ${book.author})
개역한글 본문: "${verseKoText || '(본문 참조)'}"

JSON 스키마:
{
  "title": "핵심 제목 (20자 내외)",
  "subtitle": "한 줄 부제",
  "godWill": "저자를 통해 원수신자와 오늘 우리에게 말씀하시는 하나님의 뜻 (3~5문장)",
  "context": "시대적·역사적·문화적 배경 (3~5문장)",
  "biblical": "성서신학적 통찰 (구속사, 구약-신약 연결, 그리스도 중심, 3~5문장)",
  "systematic": "조직신학적 통찰 (신론/기독론/성령론/구원론/인간론 등, 3~5문장)",
  "historical": "역사신학적 조명 (교부·종교개혁·교회사적 해석, 3~5문장)",
  "practical": "실천신학적 적용 (오늘의 삶, 공동체, 한국 거주 외국인 이웃 환대 포함, 3~5문장)",
  "questions": ["묵상 질문 1", "묵상 질문 2"],
  "prayer": "마무리 기도문 (3~4문장)"
}`;

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.5 }
      })
    });
    if (!res.ok) throw new Error(`Gemini API 오류 (HTTP ${res.status})`);
    const json = await res.json();
    const raw = json && json.candidates && json.candidates[0] && json.candidates[0].content && json.candidates[0].content.parts && json.candidates[0].content.parts[0] && json.candidates[0].content.parts[0].text;
    if (!raw) throw new Error('응답이 비어 있습니다.');
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    return JSON.parse(cleaned);
  }

  window.BibleAPI = {
    ensureCatalogs,
    fetchChapter,
    getVerseText,
    generateAIMeditation,
    clearCache
  };
})();
