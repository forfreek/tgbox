"""Audit generated HTML and sitemaps without requesting production resources.

Python 3 standard library only. HTTP status/header facts belong in a separate live
inspection; local artifacts do not prove the response served by the Worker.
"""
import argparse
import json
import re
import sys
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
from urllib.robotparser import RobotFileParser
import xml.etree.ElementTree as ET


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.canonicals = []
        self.alternates = {}
        self.directives = {}
        self.links = set()
        self.redirect = False

    def handle_starttag(self, tag, attributes):
        a = dict(attributes)
        rel = a.get("rel", "").lower().split()
        if tag == "link" and "canonical" in rel:
            self.canonicals.append(a.get("href", ""))
        if tag == "link" and "alternate" in rel and a.get("hreflang"):
            self.alternates[a["hreflang"]] = a.get("href", "")
        if tag == "meta":
            name = a.get("name", "").lower()
            if name in ("robots", "googlebot"):
                self.directives.setdefault(name, []).append(a.get("content", ""))
            if a.get("http-equiv", "").lower() == "refresh":
                self.redirect = True
        if tag == "a" and a.get("href"):
            self.links.add(a["href"])


def tokens(values):
    return {v for value in values for v in re.split(r"[\s,]+", value.lower()) if v}


def audit(directory, origin):
    root = Path(directory)
    site = urlsplit(origin)
    if site.scheme != "https" or not site.netloc or site.path not in ("", "/") or site.query or site.fragment:
        raise ValueError("origin must be an HTTPS origin")
    origin = origin.rstrip("/")
    if not root.is_dir() or not (root / "index.html").is_file():
        raise ValueError("expected client directory with index.html")
    issues = []

    def issue(code, url, detail):
        issues.append({"code": code, "url": url, "detail": detail})

    def local(url):
        p = urlsplit(url)
        return p.scheme == site.scheme and p.netloc == site.netloc

    def route(file):
        value = file.relative_to(root).as_posix()
        return "/" + (value[:-10] if value.endswith("index.html") else value)

    pages = {}
    robots = RobotFileParser()
    robots_file = root / "robots.txt"
    robots.parse(robots_file.read_text(encoding="utf-8").splitlines() if robots_file.exists() else [])
    for file in sorted(root.rglob("*.html")):
        parser = PageParser()
        parser.feed(file.read_text(encoding="utf-8"))
        url = origin + route(file)
        generic = tokens(parser.directives.get("robots", []))
        google = generic | tokens(parser.directives.get("googlebot", []))
        pages[url] = {
            "url": url,
            "locale": "en" if urlsplit(url).path.startswith("/en/") else "zh-hant" if urlsplit(url).path.startswith("/zh-hant/") else "zh",
            "family": next((v for v in ("detail", "channel", "group", "bot", "tag", "guides", "help") if re.match(rf"^/(en/|zh-hant/)?{v}/", urlsplit(url).path)), "other"),
            "artifact": file.relative_to(root).as_posix(),
            "httpStatus": None,
            "responseRobots": None,
            "googleCrawlAllowed": robots.can_fetch("Googlebot", url) if robots_file.exists() else None,
            "statusEvidence": "local artifact only",
            "canonical": [urljoin(url, c) for c in parser.canonicals],
            "robots": parser.directives,
            "googleIndexable": not ({"noindex", "none"} & google) and not parser.redirect,
            "genericIndexable": not ({"noindex", "none"} & generic) and not parser.redirect,
            "redirect": parser.redirect,
            "alternates": {lang: urljoin(url, target) for lang, target in parser.alternates.items()},
            "sitemaps": [],
            "lastmod": [],
            "inbound": [],
            "links": sorted({urljoin(url, link).split("#")[0] for link in parser.links}),
        }
    maps = {}
    memberships = {}
    for file in sorted(root.glob("sitemap*.xml")):
        name = file.name
        try:
            tree = ET.parse(file).getroot()
        except ET.ParseError as error:
            issue("invalid-xml", name, str(error))
            continue
        kind = tree.tag.rsplit("}", 1)[-1]
        if kind not in ("sitemapindex", "urlset"):
            issue("invalid-xml-root", name, kind)
            continue
        items = []
        for element in tree:
            fields = {child.tag.rsplit("}", 1)[-1]: child.text for child in element}
            loc = (fields.get("loc") or "").strip()
            if not loc:
                issue("missing-loc", name, "sitemap entry has no loc")
                continue
            if loc in items:
                issue("duplicate-loc", name, loc)
            items.append(loc)
            if not local(loc) or urlsplit(loc).query or urlsplit(loc).fragment:
                issue("noncanonical-loc", name, loc)
            if kind == "urlset":
                memberships.setdefault(loc, set()).add(name)
                if loc not in pages:
                    issue("missing-artifact", loc, name)
                else:
                    page = pages[loc]
                    page["sitemaps"].append(name)
                    if fields.get("lastmod"):
                        page["lastmod"].append({"sitemap": name, "value": fields["lastmod"], "reason": "declared by generator; not independently verified"})
                for child in element:
                    if child.tag.rsplit("}", 1)[-1] == "link" and child.get("href"):
                        target = child.get("href")
                        match = pages.get(target)
                        if not match or match["redirect"] or not match["genericIndexable"]:
                            issue("sitemap-alternate-unavailable", loc, f"{child.get('hreflang')} -> {target}")
        maps[name] = {"kind": kind, "items": items}

    def expand(name, stack=()):
        if name in stack:
            issue("sitemap-cycle", name, " -> ".join((*stack, name)))
            return set()
        if name not in maps:
            issue("missing-sitemap", name, "referenced by index")
            return set()
        data = maps[name]
        if data["kind"] == "urlset":
            return set(data["items"])
        result = set()
        for target in data["items"]:
            if not local(target):
                continue
            child = unquote(urlsplit(target).path).lstrip("/")
            if "/" in child:
                issue("invalid-sitemap-path", name, target)
                continue
            urls = expand(child, (*stack, name))
            overlap = result & urls
            if overlap:
                issue("duplicate-index-url", name, ", ".join(sorted(overlap)))
            result |= urls
        return result

    full = expand("sitemap-index.xml")
    google_name = "sitemap-google.xml" if "sitemap-google.xml" in maps else "sitemap-core.xml"
    google = expand(google_name)
    for url in sorted(google - full):
        issue("google-outside-full", url, google_name)
    for url, page in pages.items():
        for target in page["links"]:
            if target in pages:
                pages[target]["inbound"].append(url)
        if url in google:
            if page["googleCrawlAllowed"] is False:
                issue("google-robots-blocked", url, "robots.txt")
            if not page["googleIndexable"]:
                issue("google-noindex", url, google_name)
            if page["canonical"] != [url]:
                issue("google-canonical", url, str(page["canonical"]))
        for lang, target in page["alternates"].items():
            match = pages.get(target)
            if not match or not match["genericIndexable"] or match["redirect"]:
                issue("html-alternate-unavailable", url, f"{lang} -> {target}")
            elif page["canonical"] == [url] and url not in match["alternates"].values():
                issue("alternate-not-reciprocal", url, f"{lang} -> {target}")
    for url in sorted(google):
        if url in pages and not pages[url]["inbound"] and url != origin + "/":
            issue("google-no-inbound", url, "no ordinary HTML link in this build")
    dates = Counter(item["value"] for page in pages.values() if page["url"] in google for item in page["lastmod"])
    report = {
        "version": 1,
        "origin": origin,
        "googleSitemap": google_name,
        "scope": "local build only; no HTTP, headers, Google index status or public bot verification",
        "summary": {"pages": len(pages), "full": len(full), "google": len(google), "googleFamilies": dict(sorted(Counter(pages[url]["family"] for url in google if url in pages).items())), "lastmodOccurrences": dict(sorted(dates.items()))},
        "googleUrls": sorted(google),
        "fullUrls": sorted(full),
        "issues": sorted(issues, key=lambda i: (i["code"], i["url"], i["detail"])),
        "pages": sorted(pages.values(), key=lambda p: p["url"]),
    }
    for page in report["pages"]:
        page["inbound"].sort()
    return report


def compare(report, previous):
    if previous["origin"] != report["origin"]:
        raise ValueError("baseline origin differs")
    return {key: {"added": sorted(set(report[key]) - set(previous[key])), "removed": sorted(set(previous[key]) - set(report[key]))} for key in ("googleUrls", "fullUrls")}


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--client", required=True)
    cli.add_argument("--origin", required=True)
    cli.add_argument("--output", required=True)
    cli.add_argument("--previous")
    cli.add_argument("--strict", action="store_true", help="exit 1 when any issue exists")
    args = cli.parse_args()
    try:
        result = audit(args.client, args.origin)
        if args.previous:
            result["diff"] = compare(result, json.loads(Path(args.previous).read_text(encoding="utf-8")))
        output = Path(args.output)
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    except (ValueError, OSError) as error:
        cli.error(str(error))
    print(json.dumps({"summary": result["summary"], "issues": len(result["issues"]), "output": str(output)}, ensure_ascii=False))
    return int(args.strict and bool(result["issues"]))


if __name__ == "__main__":
    sys.exit(main())
