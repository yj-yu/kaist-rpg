"""Offline contract checks for the Mapillary discovery report."""
import io
import json
import sys
import unittest
from pathlib import Path
from unittest.mock import patch
from urllib.parse import parse_qs, urlsplit

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
import facade_candidates


class ImageryEvidenceTest(unittest.TestCase):
    def setUp(self):
        self.marker = "SYNTHETIC_SENTINEL"
        self.point = {"type": "Point", "coordinates": [127.36, 36.37]}
        self.creator = {"id": "42", "username": "fixture_creator"}
        fixture = {"id": "123", "captured_at": 1700000000000,
                   "computed_geometry": self.point, "creator": self.creator,
                   "thumb_url": "https://example.invalid/private?signature=" + self.marker}
        payload = {"data": [fixture], "paging": {"next": fixture["thumb_url"]}}
        with patch.object(facade_candidates.urllib.request, "urlopen",
                          return_value=io.BytesIO(json.dumps(payload).encode())) as transport:
            self.rows = facade_candidates.discover([127.35, 36.36, 127.37, 36.38], self.marker)
        request = transport.call_args.args[0]
        self.fields = parse_qs(urlsplit(request.full_url).query)["fields"][0].split(",")

    def test_missing_and_untrusted_fields(self):
        dirty = "https://example.invalid/signed?signature=" + self.marker
        fixtures = [{"id": "1"}, {"id": dirty}, {},
                    {"id": "2", "creator": {"id": "7", "username": dirty, "avatar": dirty},
                     "computed_geometry": {**self.point, "url": dirty}, "captured_at": dirty},
                    {"id": "3", "creator": {"username": "fixture_only"}, "compass_angle": 23},
                    {"id": "4", "creator": None}]
        with patch.object(facade_candidates.urllib.request, "urlopen",
                          return_value=io.BytesIO(json.dumps({"data": fixtures}).encode())):
            rows = facade_candidates.discover([0, 0, 1, 1], self.marker)
        self.assertEqual([r["id"] for r in rows], ["1", "2", "3", "4"])
        self.assertNotIn("creator", rows[0])
        self.assertNotIn("creator", rows[3])
        self.assertIsNone(rows[0]["geometry"])
        self.assertIsNone(rows[1]["captured_at"])
        self.assertEqual(rows[1]["geometry"], self.point)
        self.assertEqual(rows[1]["creator"], {"id": "7"})
        self.assertEqual(rows[2]["creator"], {"username": "fixture_only"})
        self.assertNotIn("compass_angle", rows[2])
        self.assertNotIn(self.marker, json.dumps(rows))

    def test_public_evidence(self):
        row, = self.rows
        self.assertEqual(row["id"], "123")
        self.assertEqual(row["captured_at"], 1700000000000)
        self.assertEqual(row["geometry"], self.point)
        self.assertEqual(row["review_url"], "https://www.mapillary.com/app/?pKey=123")

    def test_private_fields_excluded(self):
        report = json.dumps(self.rows)
        self.assertNotIn(self.marker, report)
        self.assertNotIn("example.invalid", report)

    def test_creator_requested(self):
        self.assertIn("creator", self.fields)

    def test_creator_preserved(self):
        self.assertEqual(self.rows[0].get("creator"), self.creator)


if __name__ == "__main__":
    unittest.main()
