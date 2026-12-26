"""Hosted private API checks without real DB or model calls."""

import os
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient
from src.app.app import app


class TestDeploymentAccess(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    def test_public_pages_remain_available(self):
        with patch.dict(os.environ, {"APP_ENV": "production", "API_ADMIN_TOKEN": "test-only"}):
            for path in ("/", "/api/health", "/api/bible/books", "/css/social-logos/kakaotalk.svg"):
                self.assertEqual(self.client.get(path).status_code, 200, path)
            self.assertTrue(self.client.get("/api/health").json()["private_api_auth_required"])

    def test_private_routes_reject_before_accessing_database_or_ai(self):
        with patch.dict(os.environ, {"APP_ENV": "production", "API_ADMIN_TOKEN": "test-only"}):
            cases = [("GET", "/api/manna"), ("POST", "/api/manna"),
                     ("DELETE", "/api/manna/record"), ("DELETE", "/api/manna/user/user"),
                     ("GET", "/api/bible/studies"), ("POST", "/api/bible/studies"),
                     ("DELETE", "/api/bible/studies/record"), ("POST", "/api/bible/study")]
            for method, path in cases:
                response = self.client.request(method, path, headers={"Authorization": "Bearer wrong"})
                self.assertEqual(response.status_code, 401, path)

    def test_missing_production_token_fails_closed(self):
        with patch.dict(os.environ, {"APP_ENV": "production", "API_ADMIN_TOKEN": ""}):
            self.assertEqual(self.client.get("/api/manna").status_code, 503)

    def test_valid_token_can_access_mocked_records(self):
        with patch.dict(os.environ, {"APP_ENV": "production", "API_ADMIN_TOKEN": "test-only"}), \
             patch("src.app.manna_app.manna.list_chat", return_value=[]) as db:
            response = self.client.get("/api/manna", headers={"Authorization": "Bearer test-only"})
            self.assertEqual(response.status_code, 200)
            db.assert_called_once()

    def test_render_flag_also_requires_token(self):
        with patch.dict(os.environ, {"APP_ENV": "", "RENDER": "true", "API_ADMIN_TOKEN": ""}):
            self.assertEqual(self.client.get("/api/manna").status_code, 503)
