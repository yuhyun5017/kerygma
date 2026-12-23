"""66-book Bible canon metadata, OT/NT language ordering, KakaoTalk parser, and prompt builder."""

from __future__ import annotations

import re
from typing import Any

from src.db import manna


# Core language order rules required by kerygma
OLD_TESTAMENT_ORDER: list[str] = ["개역한글", "히브리어", "헬라어", "아랍어", "영어"]
NEW_TESTAMENT_ORDER: list[str] = ["개역한글", "헬라어", "히브리어", "아랍어", "영어"]

CORE_LANGUAGES: list[dict[str, Any]] = [
    {"code": "ko", "name": "개역한글", "native_name": "한국어 (개역한글)", "direction": "ltr", "required_foreign": False, "group": "core"},
    {"code": "he", "name": "히브리어", "native_name": "עברית", "direction": "rtl", "required_foreign": False, "group": "core"},
    {"code": "el", "name": "헬라어", "native_name": "Ελληνικά", "direction": "ltr", "required_foreign": False, "group": "core"},
    {"code": "ar", "name": "아랍어", "native_name": "العربية", "direction": "rtl", "required_foreign": False, "group": "core"},
    {"code": "en", "name": "영어", "native_name": "English", "direction": "ltr", "required_foreign": False, "group": "core"},
]

REQUIRED_FOREIGN_LANGUAGES: list[dict[str, Any]] = [
    {"code": "uz", "name": "우즈벡어", "native_name": "O'zbekcha", "direction": "ltr", "required_foreign": True, "group": "required_foreign"},
    {"code": "fa", "name": "이란어 (페르시아어)", "native_name": "فارسی", "direction": "rtl", "required_foreign": True, "group": "required_foreign"},
    {"code": "si", "name": "스리랑카어 (싱할라어)", "native_name": "සිංහල", "direction": "ltr", "required_foreign": True, "group": "required_foreign"},
]

EXTRA_FOREIGN_LANGUAGES: list[dict[str, Any]] = [
    {"code": "ta", "name": "스리랑카 타밀어", "native_name": "தமிழ்", "direction": "ltr", "required_foreign": False, "group": "extra_foreign"},
    {"code": "zh", "name": "중국어 (간체)", "native_name": "中文 (简体)", "direction": "ltr", "required_foreign": False, "group": "extra_foreign"},
    {"code": "vi", "name": "베트남어", "native_name": "Tiếng Việt", "direction": "ltr", "required_foreign": False, "group": "extra_foreign"},
    {"code": "th", "name": "태국어", "native_name": "ภาษาไทย", "direction": "ltr", "required_foreign": False, "group": "extra_foreign"},
    {"code": "mn", "name": "몽골어", "native_name": "Монгол", "direction": "ltr", "required_foreign": False, "group": "extra_foreign"},
    {"code": "tl", "name": "필리핀어 (타갈로그)", "native_name": "Tagalog", "direction": "ltr", "required_foreign": False, "group": "extra_foreign"},
    {"code": "id", "name": "인도네시아어", "native_name": "Bahasa Indonesia", "direction": "ltr", "required_foreign": False, "group": "extra_foreign"},
    {"code": "ne", "name": "네팔어", "native_name": "नेपाली", "direction": "ltr", "required_foreign": False, "group": "extra_foreign"},
    {"code": "km", "name": "캄보디아어 (크메르)", "native_name": "ភាសាខ្មែរ", "direction": "ltr", "required_foreign": False, "group": "extra_foreign"},
    {"code": "my", "name": "미얀마어 (버마어)", "native_name": "မြန်မာဘာသာ", "direction": "ltr", "required_foreign": False, "group": "extra_foreign"},
    {"code": "ru", "name": "러시아어", "native_name": "Русский", "direction": "ltr", "required_foreign": False, "group": "extra_foreign"},
    {"code": "ja", "name": "일본어", "native_name": "日本語", "direction": "ltr", "required_foreign": False, "group": "extra_foreign"},
]

LANG_BY_CODE: dict[str, dict[str, Any]] = {
    item["code"]: item for item in (CORE_LANGUAGES + REQUIRED_FOREIGN_LANGUAGES + EXTRA_FOREIGN_LANGUAGES)
}

# (id, code, ko, en, abbr, testament, category, chapters)
_RAW_BOOKS: list[tuple[int, str, str, str, list[str], str, str, int]] = [
    # 구약 39권
    (1, "GEN", "창세기", "Genesis", ["창", "창세"], "OT", "오경", 50),
    (2, "EXO", "출애굽기", "Exodus", ["출", "출애"], "OT", "오경", 40),
    (3, "LEV", "레위기", "Leviticus", ["레", "레위"], "OT", "오경", 27),
    (4, "NUM", "민수기", "Numbers", ["민", "민수"], "OT", "오경", 36),
    (5, "DEU", "신명기", "Deuteronomy", ["신", "신명"], "OT", "오경", 34),
    (6, "JOS", "여호수아", "Joshua", ["수", "여호"], "OT", "역사서", 24),
    (7, "JDG", "사사기", "Judges", ["삿", "사사"], "OT", "역사서", 21),
    (8, "RUT", "룻기", "Ruth", ["룻"], "OT", "역사서", 4),
    (9, "1SA", "사무엘상", "1 Samuel", ["삼상"], "OT", "역사서", 31),
    (10, "2SA", "사무엘하", "2 Samuel", ["삼하"], "OT", "역사서", 24),
    (11, "1KI", "열왕기상", "1 Kings", ["왕상"], "OT", "역사서", 22),
    (12, "2KI", "열왕기하", "2 Kings", ["왕하"], "OT", "역사서", 25),
    (13, "1CH", "역대상", "1 Chronicles", ["대상"], "OT", "역사서", 29),
    (14, "2CH", "역대하", "2 Chronicles", ["대하"], "OT", "역사서", 36),
    (15, "EZR", "에스라", "Ezra", ["스", "에스"], "OT", "역사서", 10),
    (16, "NEH", "느헤미야", "Nehemiah", ["느", "느헤"], "OT", "역사서", 13),
    (17, "EST", "에스더", "Esther", ["에", "에스더"], "OT", "역사서", 10),
    (18, "JOB", "욥기", "Job", ["욥"], "OT", "시가서", 42),
    (19, "PSA", "시편", "Psalms", ["시", "시편"], "OT", "시가서", 150),
    (20, "PRO", "잠언", "Proverbs", ["잠", "잠언"], "OT", "시가서", 31),
    (21, "ECC", "전도서", "Ecclesiastes", ["전", "전도"], "OT", "시가서", 12),
    (22, "SNG", "아가", "Song of Songs", ["아", "아가"], "OT", "시가서", 8),
    (23, "ISA", "이사야", "Isaiah", ["사", "이사"], "OT", "대선지서", 66),
    (24, "JER", "예레미야", "Jeremiah", ["렘", "예레"], "OT", "대선지서", 52),
    (25, "LAM", "예레미야 애가", "Lamentations", ["애", "애가"], "OT", "대선지서", 5),
    (26, "EZK", "에스겔", "Ezekiel", ["겔", "에스겔"], "OT", "대선지서", 48),
    (27, "DAN", "다니엘", "Daniel", ["단", "다니"], "OT", "대선지서", 12),
    (28, "HOS", "호세아", "Hosea", ["호", "호세"], "OT", "소선지서", 14),
    (29, "JOL", "요엘", "Joel", ["욜", "요엘"], "OT", "소선지서", 3),
    (30, "AMO", "아모스", "Amos", ["암", "아모"], "OT", "소선지서", 9),
    (31, "OBA", "오바댜", "Obadiah", ["옵", "오바"], "OT", "소선지서", 1),
    (32, "JON", "요나", "Jonah", ["욘", "요나"], "OT", "소선지서", 4),
    (33, "MIC", "미가", "Micah", ["미", "미가"], "OT", "소선지서", 7),
    (34, "NAM", "나훔", "Nahum", ["나", "나훔"], "OT", "소선지서", 3),
    (35, "HAB", "하박국", "Habakkuk", ["합", "하박"], "OT", "소선지서", 3),
    (36, "ZEP", "스바냐", "Zephaniah", ["습", "스바"], "OT", "소선지서", 3),
    (37, "HAG", "학개", "Haggai", ["학", "학개"], "OT", "소선지서", 2),
    (38, "ZEC", "스가랴", "Zechariah", ["슥", "스가"], "OT", "소선지서", 14),
    (39, "MAL", "말라기", "Malachi", ["말", "말라"], "OT", "소선지서", 4),
    # 신약 27권
    (40, "MAT", "마태복음", "Matthew", ["마", "마태"], "NT", "복음서", 28),
    (41, "MRK", "마가복음", "Mark", ["막", "마가"], "NT", "복음서", 16),
    (42, "LUK", "누가복음", "Luke", ["눅", "누가"], "NT", "복음서", 24),
    (43, "JHN", "요한복음", "John", ["요", "요한"], "NT", "복음서", 21),
    (44, "ACT", "사도행전", "Acts", ["행", "사도"], "NT", "역사서", 28),
    (45, "ROM", "로마서", "Romans", ["롬", "로마"], "NT", "바울서신", 16),
    (46, "1CO", "고린도전서", "1 Corinthians", ["고전"], "NT", "바울서신", 16),
    (47, "2CO", "고린도후서", "2 Corinthians", ["고후"], "NT", "바울서신", 13),
    (48, "GAL", "갈라디아서", "Galatians", ["갈", "갈라"], "NT", "바울서신", 6),
    (49, "EPH", "에베소서", "Ephesians", ["엡", "에베"], "NT", "바울서신", 6),
    (50, "PHP", "빌립보서", "Philippians", ["빌", "빌립"], "NT", "바울서신", 4),
    (51, "COL", "골로새서", "Colossians", ["골", "골로"], "NT", "바울서신", 4),
    (52, "1TH", "데살로니가전서", "1 Thessalonians", ["살전"], "NT", "바울서신", 5),
    (53, "2TH", "데살로니가후서", "2 Thessalonians", ["살후"], "NT", "바울서신", 3),
    (54, "1TI", "디모데전서", "1 Timothy", ["딤전"], "NT", "바울서신", 6),
    (55, "2TI", "디모데후서", "2 Timothy", ["딤후"], "NT", "바울서신", 4),
    (56, "TIT", "디도서", "Titus", ["딛", "디도"], "NT", "바울서신", 3),
    (57, "PHM", "빌레몬서", "Philemon", ["몬", "빌레"], "NT", "바울서신", 1),
    (58, "HEB", "히브리서", "Hebrews", ["히", "히브"], "NT", "일반서신", 13),
    (59, "JAS", "야고보서", "James", ["약", "야고"], "NT", "일반서신", 5),
    (60, "1PE", "베드로전서", "1 Peter", ["벧전"], "NT", "일반서신", 5),
    (61, "2PE", "베드로후서", "2 Peter", ["벧후"], "NT", "일반서신", 3),
    (62, "1JN", "요한일서", "1 John", ["요일"], "NT", "일반서신", 5),
    (63, "2JN", "요한이서", "2 John", ["요이"], "NT", "일반서신", 1),
    (64, "3JN", "요한삼서", "3 John", ["요삼"], "NT", "일반서신", 1),
    (65, "JUD", "유다서", "Jude", ["유", "유다"], "NT", "일반서신", 1),
    (66, "REV", "요한계시록", "Revelation", ["계", "요계", "계시"], "NT", "예언서", 22),
]

BIBLE_BOOKS: list[dict[str, Any]] = [
    {
        "id": bid,
        "code": code,
        "ko": ko,
        "en": en,
        "abbr": abbr,
        "testament": testament,
        "category": category,
        "chapters": chapters,
    }
    for bid, code, ko, en, abbr, testament, category, chapters in _RAW_BOOKS
]

BOOK_BY_ID: dict[int, dict[str, Any]] = {b["id"]: b for b in BIBLE_BOOKS}
BOOK_BY_CODE: dict[str, dict[str, Any]] = {b["code"]: b for b in BIBLE_BOOKS}

_EXTRA_ALIASES = {
    "matt": "MAT", "mt": "MAT", "mk": "MRK", "lk": "LUK", "jn": "JHN",
    "gen": "GEN", "ex": "EXO", "exod": "EXO", "lev": "LEV", "num": "NUM", "deut": "DEU",
    "josh": "JOS", "judg": "JDG", "ps": "PSA", "psa": "PSA", "psalm": "PSA", "prov": "PRO",
    "isa": "ISA", "jer": "JER", "ezek": "EZK", "dan": "DAN", "rom": "ROM",
    "1cor": "1CO", "2cor": "2CO", "gal": "GAL", "eph": "EPH", "phil": "PHP",
    "col": "COL", "1thess": "1TH", "2thess": "2TH", "1tim": "1TI", "2tim": "2TI",
    "heb": "HEB", "jas": "JAS", "1pet": "1PE", "2pet": "2PE", "1jn": "1JN",
    "2jn": "2JN", "3jn": "3JN", "rev": "REV",
    "고린도전": "1CO", "고린도후": "2CO", "예레미야애가": "LAM", "아가서": "SNG",
}


def _build_alias_list() -> list[tuple[str, dict[str, Any]]]:
    aliases: list[tuple[str, dict[str, Any]]] = []
    for book in BIBLE_BOOKS:
        aliases.append((book["ko"], book))
        for abbr in book["abbr"]:
            aliases.append((abbr, book))
        aliases.append((book["en"], book))
        compact_en = re.sub(r"\s+", "", book["en"])
        if compact_en != book["en"]:
            aliases.append((compact_en, book))
    for alias, code in _EXTRA_ALIASES.items():
        if code in BOOK_BY_CODE:
            aliases.append((alias, BOOK_BY_CODE[code]))
    aliases.sort(key=lambda pair: len(pair[0]), reverse=True)
    return aliases


_ALIAS_LIST = _build_alias_list()
_ALIAS_MAP = {alias.lower(): book for alias, book in _ALIAS_LIST}
_ALIAS_PATTERN = "|".join(re.escape(alias) for alias, _ in _ALIAS_LIST)
_REF_REGEX = re.compile(
    rf"(?:^|[^가-힣A-Za-z0-9])({_ALIAS_PATTERN})\s*(\d{{1,3}})\s*(?:(장|편|:|\.)\s*(\d{{1,3}})?\s*(?:절)?(?:\s*[-~–]\s*(\d{{1,3}})\s*(?:절)?)?)?",
    re.IGNORECASE,
)


def get_core_order(testament: str) -> list[str]:
    """구약은 한→히→헬→아→영, 신약은 한→헬→히→아→영 순서를 반환합니다."""
    if testament == "OT":
        return list(OLD_TESTAMENT_ORDER)
    return list(NEW_TESTAMENT_ORDER)


def format_reference_label(book: dict[str, Any], chapter: int, verse: int | None, end_verse: int | None = None) -> str:
    unit = "편" if book["code"] == "PSA" else "장"
    if not verse:
        return f"{book['ko']} {chapter}{unit}"
    if end_verse and end_verse > verse:
        return f"{book['ko']} {chapter}{unit} {verse}-{end_verse}절"
    return f"{book['ko']} {chapter}{unit} {verse}절"


def parse_kakao_meta(message: str) -> dict[str, str]:
    text = (message or "").strip()
    m1 = re.match(r"^\[([^\]]+)\]\s*\[([^\]]+)\]\s*([\s\S]+)$", text)
    if m1:
        return {"sender": m1.group(1).strip(), "time": m1.group(2).strip(), "body": m1.group(3).strip()}
    m2 = re.match(
        r"^(\d{4}[년.\-\s]+\d{1,2}[월.\-\s]+\d{1,2}[일.\s]*(?:오전|오후)?\s*\d{1,2}:\d{2}),\s*([^:]+?)\s*:\s*([\s\S]+)$",
        text,
    )
    if m2:
        return {"time": m2.group(1).strip(), "sender": m2.group(2).strip(), "body": m2.group(3).strip()}
    return {"sender": "", "time": "", "body": text}


def extract_references(message: str) -> list[dict[str, Any]]:
    text = (message or "").replace("\u200b", "")
    results: list[dict[str, Any]] = []
    seen: set[str] = set()

    for m in _REF_REGEX.finditer(text):
        alias_matched = m.group(1)
        ch_num = int(m.group(2))
        sep = m.group(3) or ""
        v_num = int(m.group(4)) if m.group(4) else None
        end_v = int(m.group(5)) if m.group(5) else None

        if len(alias_matched) == 1 and not sep and not v_num:
            continue

        book = _ALIAS_MAP.get(alias_matched.lower())
        if not book:
            continue
        if ch_num < 1 or ch_num > book["chapters"]:
            continue

        trailing = text[m.end() : m.end() + 2]
        if alias_matched == "시" and not sep and not v_num:
            continue
        if alias_matched == "수" and re.match(r"^[명개년월일시분]", trailing):
            continue
        if sep == "" and not v_num and re.match(r"^[년월일시분초원명권]", trailing):
            continue

        verse = v_num if v_num and v_num >= 1 else 1
        is_chapter_only = v_num is None
        final_end = end_v if end_v and end_v >= verse else None
        key = f"{book['id']}:{ch_num}:{verse}:{final_end or ''}:{'C' if is_chapter_only else 'V'}"
        if key in seen:
            continue
        seen.add(key)

        results.append(
            {
                "book_id": book["id"],
                "book_code": book["code"],
                "book_ko": book["ko"],
                "book_en": book["en"],
                "testament": book["testament"],
                "category": book["category"],
                "chapter": ch_num,
                "verse": verse,
                "end_verse": final_end,
                "is_chapter_only": is_chapter_only,
                "label": format_reference_label(book, ch_num, None if is_chapter_only else verse, final_end),
                "core_language_order": get_core_order(book["testament"]),
            }
        )
    return results


def parse_kakao_message(message: str) -> dict[str, Any]:
    meta = parse_kakao_meta(message)
    refs = extract_references(meta["body"] or message)
    return {
        "sender": meta["sender"],
        "time": meta["time"],
        "raw_message": (message or "").strip(),
        "primary": refs[0] if refs else None,
        "references": refs,
    }


def build_theology_prompt(
    verse_label: str,
    verse_text: str = "",
    reference: dict[str, Any] | None = None,
    selected_foreign_codes: list[str] | None = None,
) -> str:
    testament_label = "구약" if reference and reference.get("testament") == "OT" else "신약"
    category = reference.get("category", "") if reference else ""
    order = get_core_order(reference["testament"]) if reference else list(NEW_TESTAMENT_ORDER)
    foreign_names = [
        LANG_BY_CODE[c]["name"]
        for c in (selected_foreign_codes or [])
        if c in LANG_BY_CODE and LANG_BY_CODE[c]["group"] != "core"
    ]
    foreign_hint = ", ".join(foreign_names) if foreign_names else "우즈벡어, 이란어(페르시아어), 스리랑카어(싱할라어)"

    return f"""당신은 개혁주의·성경신학·조직신학·역사신학·실천신학에 정통한 신학 교수입니다.
히브리적 성경 이해와 예수 그리스도의 부활 중심 해석으로 아래 구절의 깊이 있는 묵상을 한국어로 작성하세요.
반드시 순수 JSON 객체만 출력하세요(마크다운 코드블록 없이).

구절: {verse_label} ({testament_label}{' · ' + category if category else ''})
기본 출력 순서: {' → '.join(order)}
함께 나누는 외국인 이웃 언어: {foreign_hint}
개역한글 본문: {verse_text or '(구절 본문 참조)'}

JSON 스키마:
{{
  "title": "핵심 제목 (20자 내외)",
  "subtitle": "한 줄 부제",
  "godWill": "저자를 통해 원수신자와 오늘 우리에게 말씀하시는 하나님의 뜻 (3~5문장)",
  "context": "시대적·역사적·문화적 배경 (3~5문장)",
  "biblical": "성서신학적 통찰 (구속사·신구약 연결·그리스도 중심, 3~5문장)",
  "systematic": "조직신학적 통찰 (신론/기독론/성령론/구원론/인간학 등, 3~5문장)",
  "historical": "역사신학적 조명 (교부·종교개혁·교회사적 해석, 3~5문장)",
  "practical": "실천신학적 적용 (일상·공동체·한국 거주 외국인 이웃 환대 포함, 3~5문장)",
  "questions": ["묵상 질문 1", "묵상 질문 2"],
  "prayer": "마무리 기도문 (3~4문장)"
}}"""


def save_bible_study(user_id: str, verse: str, language: str, analysis: str, model: str = "") -> dict:
    return manna.save_study(user_id=user_id, verse=verse, language=language, analysis=analysis, model=model)


def list_bible_studies(user_id: str | None = None, limit: int = 20) -> list[dict]:
    return manna.list_studies(user_id=user_id, limit=limit)


def delete_bible_study(study_id: str) -> dict | None:
    return manna.delete_study(study_id=study_id)
