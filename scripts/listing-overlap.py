"""Compare explicitly selected listing pairs from saved public HTML.

No network or index changes. Input is a client tree with /route/index.html files.
All pagination discovered in the first page must be present; incomplete captures
fail rather than making overlap look lower. Output may contain public usernames,
so keep the full report outside Git, alongside the captured HTML.
"""
import argparse
import csv
import io
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import zipfile


class Listing(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.entries = []
        self.links = []
        self.canonical = []
        self.alternates = {}
        self.robots = {}
        self.title = ""
        self.description = ""
        self.in_title = False

    def handle_starttag(self, tag, attributes):
        a = dict(attributes)
        if tag == "article" and "data-entry-card" in a:
            self.entries.append(a["data-entry-card"].casefold())
        if tag == "a" and a.get("href"):
            self.links.append(a["href"])
        if tag == "link" and a.get("rel") == "canonical":
            self.canonical.append(a.get("href"))
        if tag == "link" and a.get("rel") == "alternate":
            self.alternates[a.get("hreflang")] = a.get("href")
        if tag == "meta":
            name = a.get("name", "").lower()
            if name in ("robots", "googlebot"):
                self.robots[name] = a.get("content", "")
            if name == "description":
                self.description = a.get("content", "")
        if tag == "title":
            self.in_title = True

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False

    def handle_data(self, data):
        if self.in_title:
            self.title += data


def load_page(client, route):
    if not re.fullmatch(r"/(?:[a-z0-9-]+/)+", route):
        raise ValueError(f"Unsafe or unsupported listing route: {route}")
    source = (client / route.strip("/") / "index.html").read_text(encoding="utf-8")
    if not re.search(r"</html>\s*$", source, re.IGNORECASE):
        raise ValueError(f"Incomplete HTML capture: {route}")
    page = Listing()
    page.feed(source)
    return page


def listing_pages(client, base):
    first = load_page(client, base)
    pattern = re.compile(re.escape(base) + r"([2-9]|[1-9][0-9]+)/$")
    numbers = [int(m[1]) for link in first.links if (m := pattern.fullmatch(link))]
    last = max(numbers, default=1)
    pages = [(base, first)]
    pages.extend((f"{base}{n}/", load_page(client, f"{base}{n}/")) for n in range(2, last + 1))
    if any(not page.entries for _, page in pages):
        raise ValueError(f"Empty or non-listing capture: {base}")
    entries = [entry for _, page in pages for entry in page.entries]
    return {
        "base": base,
        "entries": sorted(set(entries)),
        "repeated_cards": len(entries) - len(set(entries)),
        "pages": [
            {
                "path": route,
                "count": len(page.entries),
                "canonical": page.canonical,
                "robots": page.robots,
                "alternates": page.alternates,
                "title": page.title,
                "description": page.description,
                "listing_links": sorted({link for link in page.links if link == base or pattern.fullmatch(link)}),
            }
            for route, page in pages
        ],
    }


def compare(left, right):
    a, b = set(left), set(right)
    union = a | b
    return {
        "left_count": len(a), "right_count": len(b),
        "intersection": len(a & b), "union": len(union),
        "intersection_over_union": len(a & b) / len(union) if union else None,
        "left_only": sorted(a - b), "right_only": sorted(b - a),
    }


def search_pages(archive):
    """Export rows are observations, never infer zero from an absent URL."""
    with zipfile.ZipFile(archive) as z:
        names = [name for name in z.namelist() if Path(name).name in ("网页.csv", "Pages.csv")]
        if len(names) != 1:
            raise ValueError("Expected one Search Console page export")
        rows = list(csv.DictReader(io.StringIO(z.read(names[0]).decode("utf-8-sig"))))
    return {next(iter(row.values())): row for row in rows}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--client", required=True, type=Path)
    parser.add_argument("--pairs", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--search-console", type=Path)
    parser.add_argument("--origin", default="https://tgsearch.app")
    args = parser.parse_args()
    if urlsplit(args.origin).path not in ("", "/"):
        parser.error("Origin must not include a route")
    pairs = json.loads(args.pairs.read_text(encoding="utf-8-sig"))
    listings = {base: listing_pages(args.client, base) for base in sorted({base for pair in pairs for base in pair})}
    traffic = search_pages(args.search_console) if args.search_console else {}
    result = {"origin": args.origin.rstrip("/"), "listings": listings, "pairs": []}
    for left, right in pairs:
        result["pairs"].append({"left": left, "right": right, **compare(listings[left]["entries"], listings[right]["entries"])})
    for base, listing in listings.items():
        listing["search_console"] = {page["path"]: traffic.get(args.origin.rstrip("/") + page["path"]) for page in listing["pages"]}
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Compared {len(pairs)} pairs; {sum(len(x['pages']) for x in listings.values())} captured pages. Report: {args.output}")


if __name__ == "__main__":
    main()
