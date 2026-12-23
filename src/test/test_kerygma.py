"""Comprehensive offline-safe tests for kerygma (model, db, app, web)."""

from __future__ import annotations

import json
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

PROJECT_ROOT = Path(__file__).resolve().parents[2]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from fastapi.testclient import TestClient  # noqa: E402
from pydantic import ValidationError  # noqa: E402

from src.app.app import app  # noqa: E402
from src.app.main import app as main_app  # noqa: E402
from src.db import DBError, bible_db, manna  # noqa: E402
from src.model import BibleParseRequest, BibleStudyRequest, StudyCreateRequest  # noqa: E402


class TestKerygmaEntrypoint(unittest.TestCase):
    def test_main_module_exposes_asgi_app(self):
        self.assertIs(main_app, app)


class TestKerygmaBibleData(unittest.TestCase):
    def test_canon_has_66_books_39_ot_27_nt(self):
        ot = [b for b in bible_db.BIBLE_BOOKS if b["testament"] == "OT"]
        nt = [b for b in bible_db.BIBLE_BOOKS if b["testament"] == "NT"]
        self.assertEqual(len(bible_db.BIBLE_BOOKS), 66)
        self.assertEqual(len(ot), 39)
        self.assertEqual(len(nt), 27)
        self.assertEqual([b["id"] for b in bible_db.BIBLE_BOOKS], list(range(1, 67)))

    def test_language_ordering_ot_and_nt(self):
        self.assertEqual(
            bible_db.get_core_order("OT"),
            ["개역한글", "히브리어", "헬라어", "아랍어", "영어"],
        )
        self.assertEqual(
            bible_db.get_core_order("NT"),
            ["개역한글", "헬라어", "히브리어", "아랍어", "영어"],
        )

    def test_required_foreign_languages_present(self):
        codes = {item["code"] for item in bible_db.REQUIRED_FOREIGN_LANGUAGES}
        self.assertTrue({"uz", "fa", "si"}.issubset(codes))


class TestKerygmaKakaoParser(unittest.TestCase):
    def test_parse_nt_kakao_message(self):
        msg = "[김재진 교수님] [오전 7:15] 오늘의 말씀: 마태복음 1장 1절 아브라함과 다윗의 자손"
        parsed = bible_db.parse_kakao_message(msg)
        self.assertEqual(parsed["sender"], "김재진 교수님")
        self.assertIsNotNone(parsed["primary"])
        ref = parsed["primary"]
        self.assertEqual(ref["book_code"], "MAT")
        self.assertEqual(ref["chapter"], 1)
        self.assertEqual(ref["verse"], 1)
        self.assertEqual(ref["testament"], "NT")
        self.assertEqual(ref["core_language_order"], bible_db.NEW_TESTAMENT_ORDER)

    def test_parse_ot_abbreviation_and_psalm(self):
        ot = bible_db.parse_kakao_message("창 1:1")
        self.assertEqual(ot["primary"]["book_code"], "GEN")
        self.assertEqual(ot["primary"]["core_language_order"], bible_db.OLD_TESTAMENT_ORDER)

        ps = bible_db.parse_kakao_message("시편 23편 1절")
        self.assertEqual(ps["primary"]["book_code"], "PSA")
        self.assertEqual(ps["primary"]["label"], "시편 23편 1절")

    def test_parse_chapter_only_and_range(self):
        ch_only = bible_db.parse_kakao_message("마태복음 1장")
        self.assertTrue(ch_only["primary"]["is_chapter_only"])
        self.assertEqual(ch_only["primary"]["label"], "마태복음 1장")

        rng = bible_db.parse_kakao_message("빌립보서 4:6-7")
        self.assertEqual(rng["primary"]["verse"], 6)
        self.assertEqual(rng["primary"]["end_verse"], 7)
        self.assertEqual(rng["primary"]["label"], "빌립보서 4장 6-7절")

    def test_parse_no_verse_returns_none(self):
        parsed = bible_db.parse_kakao_message("오늘 오후 3시에 뵙겠습니다.")
        self.assertIsNone(parsed["primary"])


class TestKerygmaModels(unittest.TestCase):
    def test_reject_blank_inputs(self):
        with self.assertRaises(ValidationError):
            BibleParseRequest(message="   ")
        with self.assertRaises(ValidationError):
            StudyCreateRequest(user_id="u1", verse="  ", language="우즈벡어", analysis="내용")
        with self.assertRaises(ValidationError):
            BibleStudyRequest(verse=" ")


class TestKerygmaDbWrapper(unittest.TestCase):
    def test_save_and_list_studies_mocked(self):
        fake_row = {
            "id": "20261223000001",
            "user_id": "prof_kim",
            "question": "[우즈벡어] 마태복음 1장 1절",
            "answer": "깊은 묵상",
            "model": "mock-model",
            "created_at": "2026-12-23T00:00:00+00:00",
        }
        with patch("src.db.manna.db_api.save_study", return_value=fake_row) as mock_save:
            saved = manna.save_study("prof_kim", "마태복음 1장 1절", "우즈벡어", "깊은 묵상", "mock-model")
            mock_save.assert_called_once()
            self.assertEqual(saved["id"], "20261223000001")
            self.assertEqual(saved["verse"], "마태복음 1장 1절")

        with patch("src.db.manna.db_api.list_studies", return_value=[{
            "id": "20261223000001",
            "user_id": "prof_kim",
            "verse": "마태복음 1장 1절",
            "language": "우즈벡어",
            "analysis": "깊은 묵상",
            "model": "mock-model",
            "created_at": "2026년12월23일 09:00:00",
        }]):
            rows = manna.list_studies(user_id="prof_kim", limit=10)
            self.assertEqual(len(rows), 1)
            self.assertEqual(rows[0]["language"], "우즈벡어")

    def test_db_error_propagates(self):
        with patch("src.db.manna.db_api.list_chat", side_effect=DBError("DB 미설정")):
            with self.assertRaises(DBError):
                manna.list_chat()


class TestKerygmaFastAPI(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)

    def test_health_and_web_static_serving(self):
        res = self.client.get("/api/health")
        self.assertEqual(res.status_code, 200)
        body = res.json()
        self.assertEqual(body["status"], "ok")
        self.assertEqual(body["app"], "kerygma")
        self.assertTrue(body["web_dir_ready"])

        idx = self.client.get("/")
        self.assertEqual(idx.status_code, 200)
        self.assertIn("kerygma", idx.text)

        css = self.client.get("/css/styles.css")
        self.assertEqual(css.status_code, 200)

        js = self.client.get("/js/app.js")
        self.assertEqual(js.status_code, 200)

    def test_books_and_languages_endpoints(self):
        all_books = self.client.get("/api/bible/books")
        self.assertEqual(all_books.status_code, 200)
        self.assertEqual(len(all_books.json()), 66)

        ot_books = self.client.get("/api/bible/books?testament=OT")
        self.assertEqual(len(ot_books.json()), 39)

        langs = self.client.get("/api/bible/languages")
        self.assertEqual(langs.status_code, 200)
        data = langs.json()
        self.assertEqual(data["old_testament_order"], ["개역한글", "히브리어", "헬라어", "아랍어", "영어"])
        self.assertEqual(data["new_testament_order"], ["개역한글", "헬라어", "히브리어", "아랍어", "영어"])
        req_codes = {l["code"] for l in data["required_foreign_languages"]}
        self.assertEqual(req_codes, {"uz", "fa", "si"})

    def test_parse_endpoint(self):
        res = self.client.post("/api/bible/parse", json={"message": "[김재진 교수님] [오전 7:20] 마태복음 1장 1절"})
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["primary"]["book_code"], "MAT")
        self.assertEqual(data["primary"]["testament"], "NT")

    def test_study_endpoint_mocked_llm(self):
        fake_json = json.dumps(
            {
                "title": "새 창조의 계보",
                "subtitle": "약속을 이루시는 예수 그리스도",
                "godWill": "언약을 신실하게 이루시는 하나님의 뜻입니다.",
                "context": "1세기 유대 공동체 배경입니다.",
                "biblical": "창세기 2:4의 메아리를 담고 있습니다.",
                "systematic": "언약신학과 기독론의 핵심입니다.",
                "historical": "이레나이우스와 칼빈의 해석입니다.",
                "practical": "이방인과 외국인 이웃을 환대합니다.",
                "questions": ["오늘 나의 순종은 무엇입니까?"],
                "prayer": "주님, 감사드립니다. 아멘.",
            },
            ensure_ascii=False,
        )
        with patch("src.app.bible_app.llm_api.ask_llm", return_value={"model": "mock-gemini", "answer": fake_json}):
            res = self.client.post(
                "/api/bible/study",
                json={"verse": "마태복음 1장 1절", "selected_languages": ["uz", "fa", "si"], "provider": "gemini"},
            )
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["language_order"], ["개역한글", "헬라어", "히브리어", "아랍어", "영어"])
        self.assertEqual(data["selected_foreign_languages"], ["uz", "fa", "si"])
        self.assertEqual(data["theology"]["title"], "새 창조의 계보")

    def test_manna_and_studies_db_error_returns_503(self):
        with patch("src.db.manna.db_api.list_chat", side_effect=DBError("Supabase 미연결")):
            res = self.client.get("/api/manna")
            self.assertEqual(res.status_code, 503)

        with patch("src.db.manna.db_api.list_studies", side_effect=DBError("Supabase 미연결")):
            res2 = self.client.get("/api/bible/studies")
            self.assertEqual(res2.status_code, 503)


if __name__ == "__main__":
    unittest.main()
