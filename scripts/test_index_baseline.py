import importlib.util
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest

spec = importlib.util.spec_from_file_location("baseline", Path(__file__).with_name("index-baseline.py"))
baseline = importlib.util.module_from_spec(spec)
spec.loader.exec_module(baseline)
ORIGIN = "https://nav.example.org"
NS = "http://www.sitemaps.org/schemas/sitemap/0.9"


class BaselineTests(unittest.TestCase):
    def setUp(self):
        self.temp = TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.page("/", '<a href="/channel/tech/">Tech</a>')
        self.page("/channel/tech/", '<a href="/">Home</a>')

    def page(self, route, body="", meta="", canonical=None):
        file = self.root / (route.lstrip("/") + "index.html")
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(f'<html><head><link rel="canonical" href="{canonical or ORIGIN+route}">{meta}</head><body>{body}</body></html>', encoding="utf-8")

    def sitemap(self, name, routes):
        values = "".join(f"<url><loc>{ORIGIN+r}</loc></url>" for r in routes)
        (self.root / name).write_text(f'<urlset xmlns="{NS}">{values}</urlset>', encoding="utf-8")

    def maps(self, core, full=None):
        self.sitemap("sitemap-pages.xml", full if full is not None else core)
        self.sitemap("sitemap-google.xml", core)
        (self.root / "sitemap-index.xml").write_text(f'<sitemapindex xmlns="{NS}"><sitemap><loc>{ORIGIN}/sitemap-pages.xml</loc></sitemap></sitemapindex>', encoding="utf-8")

    def check(self):
        return baseline.audit(self.root, ORIGIN)

    def codes(self):
        return {x["code"] for x in self.check()["issues"]}

    def test_valid_build_and_inbound(self):
        self.maps(["/", "/channel/tech/"])
        report = self.check()
        self.assertEqual(report["issues"], [])
        tech = next(p for p in report["pages"] if p["url"].endswith("/channel/tech/"))
        self.assertEqual(tech["inbound"], [ORIGIN+"/"])
        self.assertIsNone(tech["httpStatus"])
        self.assertEqual(tech["locale"], "zh")

    def test_locales_query_fragments_missing_and_noncanonical(self):
        self.page("/en/", '<a href="/zh-hant/">繁</a>')
        self.page("/zh-hant/", '<a href="/en/">en</a>')
        self.maps(["/", "/en/", "/zh-hant/", "/gone/", "/channel/tech", "/?q=x"])
        self.assertIn("missing-artifact", self.codes())
        self.assertIn("noncanonical-loc", self.codes())
        self.assertEqual({p["locale"] for p in self.check()["pages"]}, {"zh", "en", "zh-hant"})

    def test_google_only_noindex_preserves_full_and_no_directive_override(self):
        self.page("/detail/bot/", meta='<meta name="robots" content="index"><meta name="googlebot" content="NoIndex, Follow">')
        self.maps(["/", "/detail/bot/"])
        self.assertIn("google-noindex", self.codes())
        page = next(p for p in self.check()["pages"] if "/detail/" in p["url"])
        self.assertTrue(page["genericIndexable"])
        self.assertFalse(page["googleIndexable"])

    def test_generic_none_and_meta_redirect(self):
        for meta in ['<meta name="robots" content="none">', '<meta http-equiv="refresh" content="0;url=/">']:
            self.page("/channel/tech/", meta=meta)
            self.maps(["/", "/channel/tech/"])
            self.assertIn("google-noindex", self.codes())

    def test_canonical_http_www_and_duplicate(self):
        self.maps(["/", "/channel/tech/", "/channel/tech/"])
        for target in ["http://nav.example.org/channel/tech/", "https://www.nav.example.org/channel/tech/", ORIGIN+"/"]:
            self.page("/channel/tech/", canonical=target)
            self.assertIn("google-canonical", self.codes())
        self.assertIn("duplicate-loc", self.codes())

    def test_missing_translation_and_reciprocal(self):
        self.maps(["/"])
        self.page("/", meta='<link rel="alternate" hreflang="en" href="/en/">')
        self.assertIn("html-alternate-unavailable", self.codes())
        self.page("/en/")
        self.assertIn("alternate-not-reciprocal", self.codes())

    def test_thin_removed_page_and_pagination_difference(self):
        self.page("/channel/tech/2/", '<a href="/channel/tech/">First</a>')
        self.maps(["/", "/channel/tech/", "/channel/tech/2/"])
        before = self.check()
        self.page("/channel/tech/", meta='<meta name="robots" content="noindex, follow">')
        self.maps(["/"], ["/", "/channel/tech/2/"])
        diff = baseline.compare(self.check(), before)
        self.assertEqual(diff["googleUrls"]["removed"], [ORIGIN+"/channel/tech/", ORIGIN+"/channel/tech/2/"])
        self.assertEqual(diff["fullUrls"]["removed"], [ORIGIN+"/channel/tech/"])

    def test_robots_and_orphan(self):
        self.page("/channel/tech/")
        self.page("/")
        self.maps(["/", "/channel/tech/"])
        (self.root / "robots.txt").write_text("User-agent: *\nDisallow: /channel/\n")
        self.assertIn("google-robots-blocked", self.codes())
        self.assertIn("google-no-inbound", self.codes())

    def test_cycle_malformed_and_missing_map(self):
        self.maps(["/"])
        (self.root / "sitemap-google.xml").write_text(f'<sitemapindex xmlns="{NS}"><sitemap><loc>{ORIGIN}/sitemap-google.xml</loc></sitemap></sitemapindex>')
        self.assertIn("sitemap-cycle", self.codes())
        (self.root / "sitemap-google.xml").write_text("<urlset>")
        self.assertIn("invalid-xml", self.codes())
        (self.root / "sitemap-google.xml").unlink()
        self.assertIn("missing-sitemap", self.codes())

    def test_google_outside_full_and_strict_cli(self):
        self.maps(["/", "/channel/tech/"], ["/"])
        self.assertIn("google-outside-full", self.codes())
        result = subprocess.run([sys.executable, str(Path(__file__).with_name("index-baseline.py")), "--client", str(self.root), "--origin", ORIGIN, "--output", str(self.root/"report.json"), "--strict"], capture_output=True)
        self.assertEqual(result.returncode, 1)
        self.assertEqual(json.loads((self.root/"report.json").read_text())["version"], 1)

    def test_lastmod_not_invented_and_repeatable(self):
        self.maps(["/"])
        self.assertEqual(self.check(), self.check())
        self.assertEqual(self.check()["pages"][0]["lastmod"], [])
        with self.assertRaises(ValueError):
            baseline.audit(self.root, "http://nav.example.org")


if __name__ == "__main__":
    unittest.main()
