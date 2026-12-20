import importlib.util
from pathlib import Path
import tempfile
import unittest
import zipfile

spec = importlib.util.spec_from_file_location("listing_overlap", Path(__file__).with_name("listing-overlap.py"))
audit = importlib.util.module_from_spec(spec)
spec.loader.exec_module(audit)


class OverlapTests(unittest.TestCase):
    def test_overlap_and_unique_items(self):
        result = audit.compare(["one", "two", "two"], ["two", "three"])
        self.assertEqual(result["intersection"], 1)
        self.assertAlmostEqual(result["intersection_over_union"], 1 / 3)
        self.assertEqual(result["left_only"], ["one"])
        self.assertEqual(result["right_only"], ["three"])
        self.assertIsNone(audit.compare([], [])["intersection_over_union"])

    def test_only_listing_cards_not_recommendation_links(self):
        page = audit.Listing()
        page.feed('<article data-entry-card="UserA"></article><a href="/detail/other/">Other</a>')
        self.assertEqual(page.entries, ["usera"])

    def test_complete_pagination_required_and_cross_locale_links_ignored(self):
        with tempfile.TemporaryDirectory() as folder:
            client = Path(folder)
            first = client / "tag/games/index.html"
            first.parent.mkdir(parents=True)
            first.write_text('<html><article data-entry-card="a"></article><a href="/tag/games/3/">3</a><a href="/en/tag/games/99/">English</a></html>', encoding="utf-8")
            with self.assertRaises(FileNotFoundError):
                audit.listing_pages(client, "/tag/games/")
            for n, name in [(2, "B"), (3, "C")]:
                target = client / f"tag/games/{n}/index.html"
                target.parent.mkdir(parents=True)
                target.write_text(f'<html><article data-entry-card="{name}"></article></html>', encoding="utf-8")
            result = audit.listing_pages(client, "/tag/games/")
            self.assertEqual(result["entries"], ["a", "b", "c"])
            self.assertEqual(len(result["pages"]), 3)

    def test_invalid_capture_and_route_fail(self):
        with tempfile.TemporaryDirectory() as folder:
            client = Path(folder)
            target = client / "tag/games/index.html"
            target.parent.mkdir(parents=True)
            target.write_text('<html><title>Please wait</title></html>', encoding="utf-8")
            with self.assertRaises(ValueError):
                audit.listing_pages(client, "/tag/games/")
            with self.assertRaises(ValueError):
                audit.load_page(client, "/../outside/")

    def test_truncated_response_with_cards_cannot_be_counted(self):
        with tempfile.TemporaryDirectory() as folder:
            client = Path(folder)
            target = client / "tag/games/index.html"
            target.parent.mkdir(parents=True)
            target.write_text('<html><article data-entry-card="a"></article>', encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "Incomplete HTML"):
                audit.listing_pages(client, "/tag/games/")

    def test_export_absence_is_not_zero_traffic(self):
        with tempfile.TemporaryDirectory() as folder:
            archive = Path(folder) / "export.zip"
            with zipfile.ZipFile(archive, "w") as z:
                z.writestr("网页.csv", "排名靠前的网页,点击次数,展示\nhttps://tgsearch.app/channel/news/3/,0,14\n".encode("utf-8-sig"))
            rows = audit.search_pages(archive)
            self.assertEqual(rows["https://tgsearch.app/channel/news/3/"]["点击次数"], "0")
            self.assertNotIn("https://tgsearch.app/channel/news/", rows)


if __name__ == "__main__":
    unittest.main()
