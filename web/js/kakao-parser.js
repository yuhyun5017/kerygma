/* =====================================================================
   kerygma — 카카오톡 메시지 & 성경 구절 파서
   한글 정식명, 약어, 영문명, 카톡 대화 내보내기(.txt), URL 파라미터 모두 지원
   ===================================================================== */

(function() {
  // Build longest-first book alias table for accurate greedy matching
  function buildAliasList() {
    const list = [];
    window.BIBLE_BOOKS.forEach(book => {
      list.push({ alias: book.ko, book });
      if (Array.isArray(book.abbr)) {
        book.abbr.forEach(a => list.push({ alias: a, book }));
      }
      // Common English aliases
      list.push({ alias: book.en, book });
      const shortEn = book.en.replace(/^(\d+)\s+/, '$1').replace(/\s+/g, '');
      if (shortEn !== book.en) list.push({ alias: shortEn, book });
    });

    // Extra common abbreviations in Korean & English
    const extras = {
      'Matt': 'MAT', 'Mt': 'MAT', 'Mk': 'MRK', 'Lk': 'LUK', 'Jn': 'JHN',
      'Gen': 'GEN', 'Ex': 'EXO', 'Exod': 'EXO', 'Lev': 'LEV', 'Num': 'NUM', 'Deut': 'DEU',
      'Josh': 'JOS', 'Judg': 'JDG', 'Ps': 'PSA', 'Psa': 'PSA', 'Psalm': 'PSA', 'Prov': 'PRO',
      'Isa': 'ISA', 'Jer': 'JER', 'Ezek': 'EZK', 'Dan': 'DAN', 'Rom': 'ROM',
      '1Cor': '1CO', '2Cor': '2CO', 'Gal': 'GAL', 'Eph': 'EPH', 'Phil': 'PHP',
      'Col': 'COL', '1Thess': '1TH', '2Thess': '2TH', '1Tim': '1TI', '2Tim': '2TI',
      'Heb': 'HEB', 'Jas': 'JAS', '1Pet': '1PE', '2Pet': '2PE', '1Jn': '1JN',
      '2Jn': '2JN', '3Jn': '3JN', 'Rev': 'REV',
      '고린도전': '1CO', '고린도후': '2CO', '데살로니가전': '1TH', '데살로니가후': '2TH',
      '디모데전': '1TI', '디모데후': '2TI', '베드로전': '1PE', '베드로후': '2PE',
      '요한1서': '1JN', '요한2서': '2JN', '요한3서': '3JN', '요한계시': 'REV',
      '예레미야애가': 'LAM', '아가서': 'SNG', '잠': 'PRO', '시편': 'PSA'
    };
    Object.entries(extras).forEach(([alias, code]) => {
      const book = window.BOOK_BY_CODE[code];
      if (book) list.push({ alias, book });
    });

    // Sort longest first to avoid matching "요" inside "요한복음" or "마" inside "마태복음"
    list.sort((a, b) => b.alias.length - a.alias.length);
    return list;
  }

  let ALIAS_LIST = null;
  function getAliases() {
    if (!ALIAS_LIST) ALIAS_LIST = buildAliasList();
    return ALIAS_LIST;
  }

  function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  /**
   * Extract KakaoTalk sender & timestamp if line matches common PC/Mobile export format
   */
  function parseKakaoLineMeta(text) {
    const trimmed = (text || '').trim();
    // Format 1 (PC export): [김재진 교수님] [오전 7:15] 메시지
    const m1 = trimmed.match(/^\[([^\]]+)\]\s*\[([^\]]+)\]\s*([\s\S]+)$/);
    if (m1) {
      return { sender: m1[1].trim(), time: m1[2].trim(), body: m1[3].trim() };
    }
    // Format 2 (Mobile export): 2026년 12월 23일 오전 7:15, 김재진 교수님 : 메시지
    const m2 = trimmed.match(/^(\d{4}[년.\-\s]+\d{1,2}[월.\-\s]+\d{1,2}[일.\s]*(?:오전|오후)?\s*\d{1,2}:\d{2}),\s*([^:]+?)\s*:\s*([\s\S]+)$/);
    if (m2) {
      return { time: m2[1].trim(), sender: m2[2].trim(), body: m2[3].trim() };
    }
    return { sender: '', time: '', body: trimmed };
  }

  /**
   * Parse the first (or all) Bible references in a text string.
   * Returns array of { book, chapter, verse, endVerse, matchText, isChapterOnly }
   */
  function extractReferences(rawText) {
    if (!rawText) return [];
    const text = rawText.replace(/\u200B/g, '');
    const aliases = getAliases();
    const aliasPattern = aliases.map(a => escapeRegExp(a.alias)).join('|');

    // Match: <book> <chapter> [장|편|:|.] [verse] [절] [-~ endVerse] [절]
    const regex = new RegExp(
      `(?:^|[^가-힣A-Za-z0-9])(${aliasPattern})\\s*(\\d{1,3})\\s*(?:(장|편|:|\\.)\\s*(\\d{1,3})?\\s*(?:절)?(?:\\s*[-~–]\\s*(\\d{1,3})\\s*(?:절)?)?)?`,
      'gi'
    );

    const results = [];
    const seenKeys = new Set();
    let match;

    while ((match = regex.exec(text)) !== null) {
      const aliasMatched = match[1];
      const chNum = parseInt(match[2], 10);
      const sep = match[3] || '';
      const vNum = match[4] ? parseInt(match[4], 10) : null;
      const endV = match[5] ? parseInt(match[5], 10) : null;

      // Require separator or verse number when alias is only 1 Korean character to avoid false positives
      if (aliasMatched.length === 1 && !sep && !vNum) continue;

      const found = aliases.find(a => a.alias.toLowerCase() === aliasMatched.toLowerCase());
      if (!found) continue;
      const book = found.book;

      if (chNum < 1 || chNum > book.chapters) continue;

      // Avoid matching bare "시 10" inside timestamps like "7시 10분"
      const trailing = text.slice(match.index + match[0].length, match.index + match[0].length + 2);
      if (aliasMatched === '시' && !sep && !vNum) continue;
      if (aliasMatched === '수' && /^[명개년월일시분]/.test(trailing)) continue;
      if (sep === '' && !vNum && /[년월일시분초원명권]/.test(trailing)) continue;

      const verse = vNum && vNum >= 1 ? vNum : 1;
      const isChapterOnly = !vNum;
      const key = `${book.id}:${chNum}:${verse}:${endV || ''}:${isChapterOnly ? 'C' : 'V'}`;
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);

      results.push({
        book,
        bookId: book.id,
        chapter: chNum,
        verse,
        endVerse: endV && endV >= verse ? endV : null,
        isChapterOnly,
        matchText: match[0].trim()
      });
    }

    return results;
  }

  /**
   * Parse a full KakaoTalk message (single pasted text)
   */
  function parseKakaoMessage(rawText) {
    const meta = parseKakaoLineMeta(rawText);
    const refs = extractReferences(meta.body || rawText);
    return {
      sender: meta.sender,
      time: meta.time,
      body: meta.body,
      raw: (rawText || '').trim(),
      refs,
      primary: refs[0] || null
    };
  }

  /**
   * Parse a KakaoTalk .txt chat export file, optionally filtering by sender name
   */
  function parseKakaoExportFile(fileText, senderFilter = '') {
    const lines = (fileText || '').split(/\r?\n/);
    const filter = (senderFilter || '').trim().toLowerCase();
    const entries = [];
    let current = null;

    const flush = () => {
      if (!current) return;
      if (filter && !current.sender.toLowerCase().includes(filter)) {
        current = null;
        return;
      }
      const refs = extractReferences(current.body);
      refs.forEach(ref => {
        entries.push({
          sender: current.sender || '발신자 미상',
          time: current.time || '',
          body: current.body.trim(),
          ref
        });
      });
      current = null;
    };

    lines.forEach(line => {
      const trimmed = line.trim();
      if (!trimmed) return;
      const meta = parseKakaoLineMeta(trimmed);
      if (meta.sender) {
        flush();
        current = { sender: meta.sender, time: meta.time, body: meta.body };
      } else if (current) {
        current.body += '\n' + trimmed;
      } else {
        // Standalone line (e.g., list of verses without Kakao header)
        const refs = extractReferences(trimmed);
        refs.forEach(ref => {
          entries.push({
            sender: '',
            time: '',
            body: trimmed,
            ref
          });
        });
      }
    });
    flush();

    return entries.reverse(); // Newest first
  }

  /**
   * Format canonical Korean reference string
   */
  function formatRef(book, chapter, verse, endVerse) {
    const unit = book.code === 'PSA' ? '편' : '장';
    if (!verse) return `${book.ko} ${chapter}${unit}`;
    if (endVerse && endVerse > verse) return `${book.ko} ${chapter}${unit} ${verse}-${endVerse}절`;
    return `${book.ko} ${chapter}${unit} ${verse}절`;
  }

  /**
   * Read deep link params (?ref=...&msg=...&sender=...&langs=...&view=...)
   */
  function parseUrlParams() {
    const params = new URLSearchParams(window.location.search);
    const refParam = params.get('ref') || '';
    const msgParam = params.get('msg') || '';
    const senderParam = params.get('sender') || '';
    const langsParam = params.get('langs') || '';
    const viewParam = params.get('view') || '';
    if (!refParam && !msgParam) return null;
    const parsed = parseKakaoMessage(msgParam || refParam);
    if (!parsed.primary && refParam) {
      const refOnly = extractReferences(refParam);
      if (refOnly[0]) parsed.primary = refOnly[0];
    }
    if (senderParam) parsed.sender = senderParam;
    if (msgParam) parsed.raw = msgParam;
    if (langsParam) {
      parsed.langs = langsParam.split(',').map(s => s.trim()).filter(Boolean);
    }
    if (['verse', 'chapter', 'book', 'canon'].includes(viewParam)) {
      parsed.view = viewParam;
    }
    return parsed.primary ? parsed : null;
  }

  window.KakaoParser = {
    parseKakaoMessage,
    parseKakaoExportFile,
    extractReferences,
    formatRef,
    parseUrlParams
  };
})();
