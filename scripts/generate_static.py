#!/usr/bin/env python3
"""Generate crawler/share-friendly static pages for the blog.

The site itself is a single-page app: every address is a hash route
(#/blog/<slug>), which search engines and link previews cannot treat as a
separate page. This script emits one real, readable HTML file per blog post
at blog/<slug>/, with a proper title, description, canonical URL and
Open Graph tags — so a post can be indexed, and so sharing its link shows
the post's own title and description instead of the generic site card.

Also emits blog/index.html (a post listing), sitemap.xml and robots.txt.

SITE_URL is the ONE place the public address lives. It currently points at
the GitHub Pages address. When the custom domain goes live, change it to
https://www.hopeanchoredinchrist.com, re-run this script, and push: the
sitemap, canonical URLs and share cards all follow from this constant.
Nothing else in the site needs to change for the switch, because the app
itself uses relative hash routes.

Usage: python3 scripts/generate_static.py
"""

import html
import json
import os
import re
from urllib.parse import quote

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# CHANGE THIS when the custom domain goes live, then re-run + push.
SITE_URL = "https://flash1095.github.io/hope-anchored-in-christ"
BANNER_V = "19"  # bump when assets/banner.jpg is replaced


def parse_post(path):
    text = open(path, encoding="utf-8").read()
    fm = {}
    body = text
    if text.startswith("---"):
        end = text.find("---", 3)
        if end != -1:
            for line in text[3:end].strip().split("\n"):
                if ":" in line:
                    key, val = line.split(":", 1)
                    fm[key.strip()] = val.strip().strip('"').strip()
            body = text[end + 3:].strip()
    slug = os.path.basename(path).replace(".md", "")
    return slug, fm, body


def esc(t):
    return html.escape(t or "", quote=True)


def inline(t):
    h = esc(t)
    h = h.replace("\\.", ".")
    # Images first (before links, which would otherwise swallow them).
    # Static pages sit two levels deep, so site-relative assets/ paths
    # become ../../assets/ here; the live app uses assets/ unchanged.
    h = re.sub(r"!\[([^\]]*)\]\(([^)]+)\)",
               lambda m: '<img src="%s" alt="%s" loading="lazy">' % (
                   "../../" + m.group(2) if m.group(2).startswith("assets/") else m.group(2),
                   m.group(1)),
               h)
    # SPA routes (#/...) become relative links from blog/<slug>/ back to the app.
    h = re.sub(r"\[([^\]]+)\]\(([^)]+)\)",
               lambda m: '<a href="%s">%s</a>' % (
                   "../../#/" + m.group(2)[2:] if m.group(2).startswith("#/") else m.group(2),
                   m.group(1)),
               h)
    h = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", h)
    h = re.sub(r"\*([^*]+)\*", r"<em>\1</em>", h)
    return h


def render_markdown(src):
    """Port of the app's renderMarkdown (assets/app.js), so static pages
    render post bodies exactly the way the app does."""
    lines = src.replace("\r\n", "\n").split("\n")
    out, i = [], 0
    while i < len(lines):
        line = lines[i]
        if re.match(r"^#{1,3}\s", line):
            level = len(re.match(r"^#+", line).group(0))
            out.append("<h%d>%s</h%d>" % (level + 1, inline(re.sub(r"^#+\s*", "", line)), level + 1))
            i += 1
        elif re.match(r"^\s*---\s*$", line):
            out.append("<hr>")
            i += 1
        elif re.match(r"^\s*>\s?", line):
            quote = []
            while i < len(lines) and re.match(r"^\s*>\s?", lines[i]):
                quote.append(re.sub(r"^\s*>\s?", "", lines[i]))
                i += 1
            out.append("<blockquote><p>" + inline(" ".join(quote)) + "</p></blockquote>")
        elif re.match(r"^\s*[-*]\s+", line):
            items = []
            while i < len(lines) and re.match(r"^\s*[-*]\s+", lines[i]):
                items.append(re.sub(r"^\s*[-*]\s+", "", lines[i]))
                i += 1
            out.append("<ul>" + "".join("<li>" + inline(t) + "</li>" for t in items) + "</ul>")
        elif is_table_start(lines, i):
            head = split_row(lines[i])
            i += 2
            body = []
            while i < len(lines) and re.match(r"^\s*\|", lines[i]):
                body.append(split_row(lines[i]))
                i += 1
            thead = "<thead><tr>" + "".join("<th>" + inline(c) + "</th>" for c in head) + "</tr></thead>"
            tbody = "<tbody>" + "".join("<tr>" + "".join("<td>" + inline(c) + "</td>" for c in r) + "</tr>" for r in body) + "</tbody>"
            out.append('<div class="study-table"><table>' + thead + tbody + "</table></div>")
        elif re.match(r"^\s*\d+\\?\.\s+", line):
            items = []
            while i < len(lines) and re.match(r"^\s*\d+\\?\.\s+", lines[i]):
                items.append(re.sub(r"^\s*\d+\\?\.\s+", "", lines[i]))
                i += 1
            out.append("<ol>" + "".join("<li>" + inline(t) + "</li>" for t in items) + "</ol>")
        elif line.strip() == "":
            i += 1
        else:
            para = []
            while (i < len(lines) and lines[i].strip() != ""
                   and not re.match(r"^#{1,3}\s", lines[i])
                   and not re.match(r"^\s*[-*]\s+", lines[i])
                   and not re.match(r"^\s*>\s?", lines[i])
                   and not re.match(r"^\s*---\s*$", lines[i])
                   and not is_table_start(lines, i)
                   and not re.match(r"^\s*\d+\\?\.\s+", lines[i])):
                para.append(lines[i])
                i += 1
            out.append("<p>" + inline(" ".join(para)) + "</p>")
    return "\n".join(out)


def is_table_start(lines, idx):
    if idx + 1 >= len(lines):
        return False
    if not re.match(r"^\s*\|", lines[idx]):
        return False
    sep = lines[idx + 1]
    return bool(re.match(r"^\s*\|[\s:|\-]+\|\s*$", sep) and "-" in sep)


def split_row(row):
    cells = row.strip()
    if cells.startswith("|"):
        cells = cells[1:]
    if cells.endswith("|"):
        cells = cells[:-1]
    return [c.strip() for c in cells.split("|")]


def plain_text(md):
    t = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", md)
    t = re.sub(r"[*#>]", "", t)
    return " ".join(t.split())


def description_for(body):
    for para in body.split("\n\n"):
        p = plain_text(para).strip()
        if p:
            if len(p) > 160:
                p = p[:157].rsplit(" ", 1)[0] + "…"
            return p
    return "Hope Anchored in Christ — a Bible study site anchored on Hebrews 6:19."


def json_ld(obj):
    # "<\/" is a valid JSON escape for "</", so the block can never break
    # out of its own <script> tag even if the text contains markup.
    return ('<script type="application/ld+json">' +
            json.dumps(obj, ensure_ascii=False).replace("</", "<\\/") +
            "</script>")


def article_ld(title, desc, url):
    return json_ld({
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": title,
        "description": desc,
        "url": url,
        "inLanguage": "en",
        "mainEntityOfPage": url,
    })


# Pre-paint theme script (v195): same localStorage key ('theme') and
# data-theme attribute as the SPA shell in index.html, so a newly
# generated static page honors a saved dark choice before first paint.
# Static pages have no toggle button (no app.js runs there); the choice
# is made in the full site. Inserted via a {theme_script} placeholder so
# the braces in the script are never parsed by .format().
THEME_SCRIPT = """<script>try{var t=localStorage.getItem('theme');if(t==='dark')document.documentElement.setAttribute('data-theme','dark');}catch(e){}</script>"""

HEADER = """<header class="site-header">
  <div class="header-inner">
    <a class="brand" href="../../#/">&#9875; Hope Anchored in Christ</a>
    <nav class="main-nav" aria-label="Main">
      <a href="../../#/">Home</a>
      <a href="../../#/explore">Explore</a>
      <a href="../../#/blog">Blog</a>
      <a href="../../#/about">About</a>
      <a href="../../#/store">Store</a>
      <a href="../../#/connect">Connect</a>
      <a href="../../#/give">Give</a>
    </nav>
  </div>
</header>

<section class="banner">
  <img src="../../assets/banner.jpg?v={banner_v}" alt="Hope Anchored in Christ — wildflower meadow with a butterfly and a bee">
</section>
"""

FOOTER = """
<footer class="site-footer">
  <p class="footer-note">Hope Anchored in Christ — anchored on Hebrews 6:19.</p>
</footer>
"""


def post_page(slug, fm, body_html, desc, series_nav=""):
    title = fm.get("title", slug)
    url = "%s/blog/%s/" % (SITE_URL, slug)
    meta_bits = [fm.get("date", "")]
    if fm.get("category"):
        meta_bits.append(fm["category"])
    if fm.get("scripture"):
        meta_bits.append(fm["scripture"])
    meta = " &middot; ".join(esc(b) for b in meta_bits if b)
    series_line = ""
    if fm.get("series"):
        series_line = '<p class="post-meta">Series: %s%s</p>' % (
            esc(fm["series"]),
            " &middot; Part %s" % esc(fm["part"]) if fm.get("part") else "")
    return """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} | Hope Anchored in Christ</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Hope Anchored in Christ">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{site}/assets/banner.jpg?v={banner_v}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="{site}/assets/banner.jpg?v={banner_v}">
{jsonld}
{theme_script}
<link rel="stylesheet" href="../../assets/style.css">
</head>
<body>
{header}
<main class="content">
<a class="back-link" href="../../#/blog">&larr; All posts</a>
<article class="post-body">
<h1>{title}</h1>
<p class="post-meta">{meta}</p>
{series_line}
{series_nav}
{body}
<p><a class="btn" href="../../#/blog/{slug}">Read on the full site &rarr;</a></p>
</article>
</main>
{footer}
</body>
</html>
""".format(title=esc(title), desc=esc(desc), url=url, site=SITE_URL,
           banner_v=BANNER_V, header=HEADER.format(banner_v=BANNER_V),
           meta=meta, body=body_html, slug=slug, footer=FOOTER,
           series_line=series_line, series_nav=series_nav,
           theme_script=THEME_SCRIPT,
           jsonld=article_ld(title, desc, url))


REL_FIELDS = ["RelatedBooks", "RelatedPeople", "RelatedEvents", "RelatedTopics",
    "ExampleObjections", "RelatedPerspective",
    "RelatedDoctrines", "RelatedQuestions", "RelatedFinds", "RelatedBook",
    "KeyPersons", "KeyPeople", "BibleBooks", "Places", "Events",
    "KeyScriptures", "KeyPassages", "KeyVerses", "ScriptureReference",
    "ScriptureIlluminated", "BibleReferences", "Tags", "Themes", "Place", "Prophet", "Course",
    "RelatedStories", "Travelers", "FromPlace", "ToPlace", "Stages", "KeyMembers"]
FIELD_HOME = {"RelatedBooks": "books", "RelatedBook": "books", "BibleBooks": "books",
    "RelatedPeople": "people", "KeyPeople": "people", "KeyPersons": "people", "Prophet": "people",
    "RelatedEvents": "stories", "Events": "stories", "RelatedTopics": "topics", "Themes": "topics",
    "RelatedDoctrines": "doctrines", "RelatedQuestions": "questions", "RelatedFinds": "finds",
    "Places": "places", "Place": "places", "Course": "courses", "RelatedStories": "stories",
    "Travelers": "people", "FromPlace": "places", "ToPlace": "places", "Stages": "places",
    "KeyMembers": "people", "ExampleObjections": "objections",
    "RelatedPerspective": "perspectives"}
SKIP_FIELDS = ["Slug", "Maps", "Image", "ImageCredit", "ImageSource", "PanelImage", "PanelImageCredit"]
VERIF_FIELDS = ["VerificationStatus", "Sources", "LastReviewed"]
# Blog-style detail pages (v304): same classification as app.js — prose
# fields read as article sections (first one is the lead paragraph, the
# rest get a heading); the rest land in a compact "Details" block. Fields
# in neither list are prose when their value is long (>150 chars), meta
# when short. Keep the two lists identical to the JS ones.
PROSE_FIELDS = ["Summary", "KeyStory", "LifeLesson", "Purpose", "Function",
    "Application", "Commandment", "Description", "Explanation", "Explanations",
    "Discussion", "Retelling", "Themes", "DetailedAnswer", "ShortAnswer",
    "SiteAssessment", "Argument", "Response", "ObjectionSummary", "BiblicalResponse",
    "BiblicalInsight", "BiblicalSignificance", "BiblicalContext", "BiblicalSupport",
    "BiblicalPrinciples", "BiblicalUsage", "TheologicalSignificance", "Definition",
    "Meaning", "Significance", "History", "HistoricalContext", "HistoricalDevelopment",
    "HistoricalEvidence", "CulturalBackground", "JewishBackground", "PointsToChrist",
    "Fulfillment", "Condition", "Covenant", "Promise", "Prophecy", "ProphecySummary",
    "Testimony", "Contribution", "HowToApply", "HowToRespond", "CommonMistake",
    "CommonObjections", "Controversy", "Interpretations", "Example",
    "FaithDiscussionExample", "LifeApplication", "PracticalChange", "CreationReflection",
    "Habitat", "Beliefs", "Practices", "Culture", "Worldview", "Issue", "Doctrine",
    "Guide", "Method", "Principle", "Pitfalls", "Story", "Outline", "BiblicalConnection",
    "ArchaeologicalFinds", "ScriptureIlluminated", "Question", "Lessons", "Steps",
    "Questions", "PostSummary", "WhatItMeans", "WhatTheBibleSays",
    "WhyItMatters", "WhyPeopleThinkIt", "WhatScriptureShows", "Overview",
    "HowChristianityDroveIt", "Evidence", "HonestNote", "TurningPoint",
    "Limitations", "Truth", "Misunderstanding", "GodsCharacter",
    "TheQuestion", "Theology", "HowToUse"]
META_FIELDS = ["RelatedBooks", "RelatedBook", "RelatedPeople", "RelatedTopics",
    "ExampleObjections", "RelatedPerspective",
    "RelatedEvents", "RelatedFinds", "RelatedDoctrines", "RelatedQuestions",
    "RelatedStories", "RelatedPlaces", "KeyVerses", "KeyPassages", "KeyScriptures",
    "ScriptureReference", "Scripture", "Reference", "Places", "KeyPeople", "KeyPersons",
    "KeyTopics", "KeyPoints", "Tags", "altNames", "AlternativeNames", "AlsoCalled",
    "Category", "Duration", "Testament", "testament", "TimelineEra", "Role", "Type",
    "Status", "Era", "Language", "PartOfSpeech", "StrongsNumber", "Subcategory",
    "EvidenceClass", "FulfillmentStatus", "Form", "Group", "Level", "Origin", "Region",
    "Period", "TimePeriod", "Subject", "Book", "Course", "Quiz", "ReadingTitle",
    "ReadingLink", "BlogPostLink", "LeonLevyLink", "BibleBooks", "BibleReferences",
    "FulfillmentPassage", "FulfillmentScriptures", "OldTestamentPassage",
    "PreservedPassages", "ScriptureExample", "OptionA", "OptionB", "OptionC",
    "OptionD", "CorrectAnswer", "Topic", "Title", "Post", "Platform", "KeyTheme",
    "KeyWork", "KeyWorks", "Profession", "Exemplar", "Founder", "Civilization",
    "Travelers", "FromPlace", "ToPlace", "Journey", "Stages", "MetaDescription",
    "SEOTitle", "LastUpdated", "Prophet", "OriginalLanguage", "ArtifactDate",
    "DateDiscovered", "DiscoveryLocation", "HistoricalPeriod", "CurrentLocation",
    "Location", "Work", "source", "sourceId", "sourceUrl", "pleiadesId", "pleiadesUrl",
    "placeSlug", "placeName", "placeIndex", "lat", "lon", "modernName",
    "modernLocation", "category", "periods", "journeys", "DateApprox", "ManuscriptID",
    "manuscriptId", "manuscriptName", "dateMin", "dateMax", "ClosestVerse",
    "Source", "Domain", "Person", "Misconception", "RelatedFigure", "Kind", "Symbol"]


def is_prose_field(field, v):
    if field in META_FIELDS:
        return False
    if field in PROSE_FIELDS:
        return True
    return len(str(v)) > 150
VERIF_MEANING = {
    "Verified": "Checked against the sources listed below. Its core claims \u2014 identification, dates, and cited passages \u2014 were matched to a scholarly or primary source.",
    "Awaiting Review": "Not yet checked against scholarly sources. Treat its claims as provisional until this entry is reviewed.",
    "Scholarly Debate": "Scholars disagree about a key claim in this entry. The entry text states the disagreement; read it as contested, not settled.",
}


def verification_box(row):
    status = (row.get("VerificationStatus") or "Awaiting Review").strip()
    cls = "fulfilled" if status == "Verified" else ("debated" if status == "Scholarly Debate" else "future")
    meaning = VERIF_MEANING.get(status, VERIF_MEANING["Awaiting Review"])
    html = '<div class="verif-box"><span class="badge %s">%s</span> <span class="verif-meaning">%s</span> <a href="#/verification">About verification</a>' % (cls, esc(status), esc(meaning))
    src = (row.get("Sources") or "").strip()
    if src:
        html += '<div class="verif-sources"><strong>Sources:</strong> ' + render_entry_field("Sources", src, None, None, None) + "</div>"
    rev = (row.get("LastReviewed") or "").strip()
    html += '<div class="verif-reviewed">Last reviewed: ' + (esc(rev) if rev else "not yet reviewed") + "</div></div>"
    return html

SNIPPET_FIELDS = ["Summary", "Description", "Retelling", "Discussion", "Story",
    "Definition", "ShortAnswer",
    "ProphecySummary", "Explanation", "BiblicalUsage", "Beliefs", "Meaning", "Promise"]
# Collections with no generic detail page: quizzes is an interactive
# player. Everything else gets a static page.
SKIP_COLLECTIONS = {"quizzes"}


def slugify(s):
    return re.sub(r"[^a-z0-9]+", "-", (s or "").lower()).strip("-")


def label(field):
    if field == "Places":
        return "Related Places"
    if field == "Place":
        return "Related Place"
    if field == "GodsCharacter":
        return "God's Character"
    if field == "ViewOfReality":
        return "View of Reality"
    if field == "HowToRespond":
        return "How to Respond"
    study_labels = {
        "StudyOverview": "Basic Book Information & Overview",
        "StudyAuthorship": "Authorship & Composition",
        "StudyHistoricalBackground": "Historical Background",
        "StudyCulturalContext": "Cultural & Religious Context",
        "StudyLiteraryStructure": "Literary Structure & Book Outline",
        "StudyChapterByChapter": "Chapter-by-Chapter Studies",
        "StudyMajorThemes": "Major Themes",
        "StudyTheologyDoctrine": "Theology & Doctrine",
        "StudyChristMessianic": "Jesus Christ & Messianic Connections",
        "StudyProphecyFulfillment": "Biblical Prophecy & Fulfillment",
        "StudyPeopleGenealogies": "Biblical People & Genealogies",
        "StudyGeographyMaps": "Biblical Geography & Maps",
        "StudyArchaeology": "Archaeology & Historical Evidence",
        "StudyLanguages": "Original Languages & Word Studies",
        "StudyManuscriptsCanon": "Ancient Manuscripts, Textual Criticism & Canon",
        "StudyApologetics": "Apologetics & Difficult Bible Passages",
        "StudyCrossReferences": "Cross-References & Biblical Connections",
        "StudyJewishBackground": "Jewish Background & Interpretation",
        "StudyEthicsApplication": "Ethics & Practical Application",
        "StudyResourcesActivities": "Bible Study Resources & Interactive Activities",
        "StudyQuizzesTrivia": "Bible Quizzes & Trivia",
        "StudyImportantVerses": "Important Bible Verses",
        "StudyEventsChronology": "Biblical Events & Chronology",
        "StudyCovenantsLaws": "Covenants, Laws & Commandments",
        "StudyMiraclesParables": "Miracles, Parables & Teachings",
        "StudySymbolism": "Symbolism, Imagery & Literary Devices",
        "StudyInterpretations": "Historical & Theological Interpretations",
        "StudyMisconceptions": "Common Misconceptions & Misinterpretations",
        "StudyQuestionsAnswers": "Questions & Answers",
        "StudyChurchHistory": "Christian Church History & Historical Reception",
        "StudyTranslations": "Bible Translation Comparisons",
        "StudyRelatedPosts": "Related Blog Posts & Articles",
        "StudySources": "Scholarly Sources, References & Further Reading",
        "StudyTakeaways": "Key Takeaways & Book Summary",
    }
    if field in study_labels:
        return study_labels[field]
    s = re.sub(r"([A-Z]+)([A-Z][a-z])", r"\1 \2", field)
    s = re.sub(r"([a-z0-9])([A-Z])", r"\1 \2", s)
    return s[:1].upper() + s[1:] if s else s


def load_collections():
    src = open(os.path.join(ROOT, "assets", "app.js"), encoding="utf-8").read()
    colls = []
    for m in re.finditer(
            r'\{\s*id:\s*"([^"]+)",\s*label:\s*"([^"]+)",\s*file:\s*"([^"]+)",\s*primary:\s*"([^"]+)"',
            src):
        colls.append({"id": m.group(1), "label": m.group(2),
                      "file": m.group(3), "primary": m.group(4)})
    return colls


def build_entry_index(colls):
    """Mirror of the app's link index, but resolving to static page URLs.

    Returns (entries, glob, home): entries in COLLECTIONS order, a global
    exact/alias index, and per-collection indexes (exact + lowercase keys).
    """
    entries = []
    by_coll = {}
    for c in colls:
        if c["id"] in SKIP_COLLECTIONS:
            continue
        rows = json.load(open(os.path.join(ROOT, c["file"]), encoding="utf-8"))
        used = set()
        coll_entries = []
        for idx, row in enumerate(rows):
            primary = (row.get(c["primary"]) or "")
            if isinstance(primary, list):
                primary = "; ".join(str(x) for x in primary)
            primary = primary.strip()
            if not primary:
                continue
            base = (row.get("Slug") or "").strip() or slugify(primary)
            slug, n = base, 2
            while slug in used:
                slug = "%s-%d" % (base, n)
                n += 1
            used.add(slug)
            e = {"coll": c["id"], "label": c["label"], "idx": idx, "row": row,
                 "slug": slug, "primary": primary, "display": primary}
            coll_entries.append(e)
            entries.append(e)
        by_coll[c["id"]] = coll_entries
    glob = {}

    def put_global(key, e):
        if key and key not in glob:
            glob[key] = e

    for e in entries:
        put_global(e["primary"], e)
        row = e["row"]
        if e["coll"] == "wordstudies":
            put_global((row.get("Word") or "").strip(), e)
        if e["coll"] == "questions":
            put_global((row.get("Slug") or "").strip(), e)
    proposed = {}
    for e in entries:
        p = e["primary"]
        cands = set()
        if "," in p:
            cands.add(p.split(",")[0].strip())
        if " of " in p:
            cands.add(p.split(" of ")[0].strip())
        words = p.replace(",", "").split()
        if len(words) > 1:
            cands.add(words[0])
            cands.add(words[-1])
        cands.add(p.lower())
        for a in cands:
            if a and a != p and len(a) > 1:
                proposed.setdefault(a, set()).add(p)
    prim_to_entry = {}
    for e in entries:
        prim_to_entry.setdefault(e["primary"], e)
    for a, owners in proposed.items():
        if len(owners) == 1 and a not in glob:
            glob[a] = prim_to_entry[next(iter(owners))]
    home = {}
    for coll_id, coll_entries in by_coll.items():
        d = {}
        for e in coll_entries:
            keys = [e["primary"]]
            if coll_id == "wordstudies":
                keys.append((e["row"].get("Word") or "").strip())
            if coll_id == "questions":
                keys.append((e["row"].get("Slug") or "").strip())
            for key in keys:
                if not key:
                    continue
                if key not in d:
                    d[key] = e
                if key.lower() not in d:
                    d[key.lower()] = e
        home[coll_id] = d
    return entries, glob, home


def static_linkify(field, value, cur_coll, glob, home):
    if field not in REL_FIELDS:
        return esc(value)
    out = []
    for tok in [t.strip() for t in value.split(";")]:
        if not tok:
            continue
        hit = None
        h = FIELD_HOME.get(field)
        if h and h in home:
            hit = home[h].get(tok) or home[h].get(tok.lower())
        if not hit:
            hit = glob.get(tok) or glob.get(tok.lower())
        if hit:
            if hit["coll"] == cur_coll:
                href = "../%s/" % hit["slug"]
            else:
                href = "../../%s/%s/" % (hit["coll"], hit["slug"])
            out.append('<a href="%s">%s</a>' % (href, esc(hit["display"] or tok)))
        else:
            out.append(esc(tok))
    return "; ".join(out)


def load_bible_books():
    """Parse the app's BIBLE_BOOKS list (slug, name, chapter count) from app.js,
    so static scripture links use the same book list as the live reader."""
    src = open(os.path.join(ROOT, "assets", "app.js"), encoding="utf-8").read()
    books = []
    for m in re.finditer(
            r'\{\s*slug:\s*"([^"]+)",\s*name:\s*"([^"]+)",\s*chapters:\s*(\d+)',
            src):
        books.append({"slug": m.group(1), "name": m.group(2),
                      "chapters": int(m.group(3))})
    return books


BIBLE_BOOKS = []

SCRIPTURE_FIELDS = ["KeyVerses", "KeyPassages", "KeyScriptures", "ScriptureReference",
                    "ScriptureIlluminated", "BibleReferences", "Scripture", "BiblicalSupport",
                    "PreservedPassages", "FulfillmentScriptures"]
# Bible book study sections (Genesis page): full markdown sections,
# rendered as expandable <details> blocks below the overview (see
# entry_page). The titles come from STUDY_LABELS.
STUDY_FIELDS = ["StudyOverview", "StudyAuthorship", "StudyHistoricalBackground",
    "StudyCulturalContext", "StudyLiteraryStructure", "StudyChapterByChapter",
    "StudyMajorThemes", "StudyTheologyDoctrine", "StudyChristMessianic",
    "StudyProphecyFulfillment", "StudyPeopleGenealogies", "StudyGeographyMaps",
    "StudyArchaeology", "StudyLanguages", "StudyManuscriptsCanon", "StudyApologetics",
    "StudyCrossReferences", "StudyJewishBackground", "StudyEthicsApplication",
    "StudyResourcesActivities", "StudyQuizzesTrivia", "StudyImportantVerses",
    "StudyEventsChronology", "StudyCovenantsLaws", "StudyMiraclesParables",
    "StudySymbolism", "StudyInterpretations", "StudyMisconceptions",
    "StudyQuestionsAnswers", "StudyChurchHistory", "StudyTranslations",
    "StudyRelatedPosts", "StudySources", "StudyTakeaways"]

STUDY_LABELS = {
    "StudyOverview": "Basic Book Information & Overview",
    "StudyAuthorship": "Authorship & Composition",
    "StudyHistoricalBackground": "Historical Background",
    "StudyCulturalContext": "Cultural & Religious Context",
    "StudyLiteraryStructure": "Literary Structure & Book Outline",
    "StudyChapterByChapter": "Chapter-by-Chapter Studies",
    "StudyMajorThemes": "Major Themes",
    "StudyTheologyDoctrine": "Theology & Doctrine",
    "StudyChristMessianic": "Jesus Christ & Messianic Connections",
    "StudyProphecyFulfillment": "Biblical Prophecy & Fulfillment",
    "StudyPeopleGenealogies": "Biblical People & Genealogies",
    "StudyGeographyMaps": "Biblical Geography & Maps",
    "StudyArchaeology": "Archaeology & Historical Evidence",
    "StudyLanguages": "Original Languages & Word Studies",
    "StudyManuscriptsCanon": "Ancient Manuscripts, Textual Criticism & Canon",
    "StudyApologetics": "Apologetics & Difficult Bible Passages",
    "StudyCrossReferences": "Cross-References & Biblical Connections",
    "StudyJewishBackground": "Jewish Background & Interpretation",
    "StudyEthicsApplication": "Ethics & Practical Application",
    "StudyResourcesActivities": "Bible Study Resources & Interactive Activities",
    "StudyQuizzesTrivia": "Bible Quizzes & Trivia",
    "StudyImportantVerses": "Important Bible Verses",
    "StudyEventsChronology": "Biblical Events & Chronology",
    "StudyCovenantsLaws": "Covenants, Laws & Commandments",
    "StudyMiraclesParables": "Miracles, Parables & Teachings",
    "StudySymbolism": "Symbolism, Imagery & Literary Devices",
    "StudyInterpretations": "Historical & Theological Interpretations",
    "StudyMisconceptions": "Common Misconceptions & Misinterpretations",
    "StudyQuestionsAnswers": "Questions & Answers",
    "StudyChurchHistory": "Christian Church History & Historical Reception",
    "StudyTranslations": "Bible Translation Comparisons",
    "StudyRelatedPosts": "Related Blog Posts & Articles",
    "StudySources": "Scholarly Sources, References & Further Reading",
    "StudyTakeaways": "Key Takeaways & Book Summary",
}


def linkify_scripture_refs(value):
    """Mirror of the app's linkifyScriptureRefs, pointing at the live reader:
    SITE_URL + '/#/bible/<slug>/<chapter>?v=<verse>' (a fragment link on a
    static page would go nowhere, so the full reader address is used)."""
    by_name = {b["name"]: b for b in BIBLE_BOOKS}
    ordered = sorted(BIBLE_BOOKS, key=lambda b: -len(b["name"]))
    last_book = None
    out_parts = []
    for part in str(value).split(";"):
        p = part.strip()
        if not p:
            continue
        found = None
        low = p.lower()
        for b in ordered:
            if low.startswith(b["name"].lower()):
                after = p[len(b["name"]):len(b["name"]) + 1]
                if after and after.isalpha():
                    continue
                found = (b, p[len(b["name"]):].strip(), b["name"])
                break
        if found is None:
            if low.startswith("psalm "):
                found = (by_name["Psalms"], p[6:].strip(), "Psalm")
            elif low.startswith("song of songs "):
                found = (by_name["Song of Solomon"], p[14:].strip(), "Song of Songs")
            elif low.startswith("song "):
                found = (by_name["Song of Solomon"], p[5:].strip(), "Song")
        book = found[0] if found else last_book
        rest = found[1] if found else p
        if found:
            last_book = book
        if book is None or not rest:
            out_parts.append(esc(p))
            continue
        links = []
        first = True
        last_chapter = None
        last_had_verse = False
        for item in rest.split(","):
            it = item.strip()
            label = (found[2] + " " + it) if (first and found) else it
            first = False
            m = re.match(r"^(\d+)(?::(\d+))?", it)
            if not m:
                links.append(esc(label))
                continue
            ch = int(m.group(1))
            verse = int(m.group(2)) if m.group(2) else None
            if not m.group(2) and last_chapter is not None and last_had_verse:
                # Verse continuation: "Numbers 13:22, 28, 33" = 13:22,
                # 13:28, 13:33, not chapters 28 and 33.
                verse = ch
                ch = last_chapter
            elif book["chapters"] == 1 and not m.group(2) and ch != 1:
                # Single-chapter book cited by verse alone ("Jude 22").
                verse = ch
                ch = 1
            if ch < 1 or ch > book["chapters"]:
                links.append(esc(label))
                continue
            if m.group(2):
                last_chapter = ch
                last_had_verse = True
            elif verse is not None and last_chapter is not None and last_had_verse:
                pass  # verse continuation: chapter unchanged
            else:
                last_chapter = ch
                last_had_verse = False
            href = "%s/#/bible/%s/%d" % (SITE_URL, book["slug"], ch)
            if verse:
                href += "?v=" + str(verse)
            links.append('<a href="%s">%s</a>' % (href, esc(label)))
        out_parts.append(", ".join(links))
    return "; ".join(out_parts)


# Prose scripture links, for long-form Response text only: finds a Bible book
# name followed by chapter:verse (with an optional range) and links it to
# the reader. Anything else stays plain text. The list-style
# linkify_scripture_refs is NOT used here -- it splits on ";" and would
# mangle prose.
_PROSE_BOOKS = None
_REF_RE = re.compile(r"^\s*(\d+):(\d+)(?:\s*[–—-]\s*(\d+)(?::(\d+))?)?")
_URL_RE = re.compile(r"https?://[^\s<>\"']+")


def _prose_books():
    global _PROSE_BOOKS
    if _PROSE_BOOKS is None:
        by_name = {b["name"]: b for b in BIBLE_BOOKS}
        names = [{"name": b["name"], "book": b} for b in BIBLE_BOOKS]
        names.append({"name": "Psalm", "book": by_name.get("Psalms")})
        names.append({"name": "Song of Songs", "book": by_name.get("Song of Solomon")})
        names.append({"name": "Song", "book": by_name.get("Song of Solomon")})
        names.sort(key=lambda n: -len(n["name"]))
        _PROSE_BOOKS = names
    return _PROSE_BOOKS


def linkify_scripture_prose(text):
    books = _prose_books()
    out = []
    i = 0
    n = len(text)
    while i < n:
        matched = False
        for entry in books:
            nm = entry["name"]
            if text[i:i + len(nm)].lower() != nm.lower():
                continue
            before = text[i - 1] if i > 0 else ""
            if before and before.isalnum():
                continue
            after = text[i + len(nm)] if i + len(nm) < n else ""
            if after and after.isalpha():
                continue
            m = _REF_RE.match(text[i + len(nm):])
            if not m:
                continue
            book = entry["book"]
            if not book:
                continue
            ch, vs = int(m.group(1)), int(m.group(2))
            if ch < 1 or ch > book["chapters"] or vs < 1:
                continue
            label = text[i:i + len(nm) + m.end()]
            out.append('<a href="%s/#/bible/%s/%d?v=%d">%s</a>' % (SITE_URL, book["slug"], ch, vs, esc(label)))
            i += len(nm) + m.end()
            matched = True
            break
        if not matched:
            out.append(esc(text[i]))
            i += 1
    return "".join(out)


def linkify_urls(html):
    def _link(m):
        u = m.group(0)
        trail = ""
        while u and u[-1] in ".,;:!?)":
            trail = u[-1] + trail
            u = u[:-1]
        if not u:
            return trail
        return '<a href="%s" target="_blank" rel="noopener">%s</a>%s' % (u, u, trail)
    parts = re.split(r"(<[^>]*>)", html)
    return "".join(_URL_RE.sub(_link, p) if not p.startswith("<") else p for p in parts)


def render_entry_field(field, value, cur_coll, glob, home):
    toks = [t.strip() for t in value.split(";") if t.strip()]
    if field == "Steps":
        return "<ol>" + "".join("<li>%s</li>" % esc(t) for t in toks) + "</ol>"
    if field in ("Questions", "Lessons"):
        return "<ul>" + "".join("<li>%s</li>" % esc(t) for t in toks) + "</ul>"
    if field in SCRIPTURE_FIELDS:
        return '<span class="related">' + linkify_scripture_refs(value) + "</span>"
    if field == "Sources":
        links = ["<a href=\"%s\" target=\"_blank\" rel=\"noopener\">%s</a>" % (esc(u), esc(u))
                 for u in [t.strip() for t in value.split(";") if t.strip()]]
        return "<br>".join(links)
    if field == "LeonLevyLink":
        return '<a href="%s" target="_blank" rel="noopener">View in the Leon Levy Dead Sea Scrolls Digital Library</a>' % esc(value)
    if field in REL_FIELDS:
        return '<span class="related">' + static_linkify(field, value, cur_coll, glob, home) + "</span>"
    if field == "Response":
        paras = [p for p in re.split(r"\n\s*\n", value) if p.strip()]
        return "".join("<p>%s</p>" % linkify_urls(linkify_scripture_prose(p)).replace("\n", "<br>") for p in paras)
    if field == "DetailedAnswer":
        paras = [p for p in re.split(r"\n\s*\n", value) if p.strip()]
        return "".join("<p>%s</p>" % esc(p).replace("\n", "<br>") for p in paras)
    return esc(value)


def entry_jsonld(title, desc, url, coll, row):
    blocks = [article_ld(title, desc, url)]
    if coll == "questions":
        q = (row.get("Question") or "").strip()
        a = plain_text(row.get("DetailedAnswer") or "").strip()
        if q and a:
            if len(a) > 2000:
                a = a[:1997].rsplit(" ", 1)[0] + "…"
            blocks.append(json_ld({
                "@context": "https://schema.org",
                "@type": "FAQPage",
                "mainEntity": [{
                    "@type": "Question",
                    "name": q,
                    "acceptedAnswer": {"@type": "Answer", "text": a},
                }],
            }))
    return "\n".join(blocks)


def split_tokens(v):
    return [t.strip() for t in str(v or "").split(";") if t.strip()]


def people_family_html(idx, genealogy, people_slugs):
    """Family section for one people static page, porting app.js's
    relations/familyMaps logic exactly (same edges, same closest-
    relationship-wins rules). Mapped names link to their static profile
    page; unmapped names link to their genealogy panel (?id=, always).
    Unmapped profiles get the honest line, never invented family."""
    nodes = (genealogy or {}).get("nodes") or []
    edges = (genealogy or {}).get("edges") or []
    node = None
    for n in nodes:
        if n.get("profileIndex") == idx:
            node = n
            break
    if node is None:
        return "<h3>Family</h3><p>No genealogy record for this person yet.</p>"
    by_id = {n["id"]: n for n in nodes}

    def merge_refs(lst):
        out = []
        for r in lst:
            if r not in out:
                out.append(r)
        return out

    def fam_name(n):
        pi = n.get("profileIndex")
        if pi is not None:
            return '<a href="../%s/">%s</a>' % (esc(people_slugs.get(pi, "")), esc(n["name"]))
        return '<a href="../../#/genealogy/%s?id=%s">%s</a>' % (
            quote(n["name"]), quote(n["id"]), esc(n["name"]))

    def fam_refs(refs):
        if not refs:
            return ""
        return ' <span class="gen-refs">' + linkify_scripture_refs("; ".join(refs)) + "</span>"

    def fam_list(m):
        if not m:
            return ""
        items = []
        for pid, refs in m.items():
            n = by_id.get(pid)
            if not n:
                continue
            items.append("<li>" + fam_name(n) + fam_refs(refs) + "</li>")
        return '<ul class="gen-rel-list">' + "".join(items) + "</ul>" if items else ""

    def relations(nid):
        fathers, mothers, spouses, children = {}, {}, {}, {}
        for e in edges:
            if e.get("child") == nid:
                if e.get("father"):
                    fathers[e["father"]] = merge_refs(fathers.get(e["father"], []) + (e.get("refs") or []))
                if e.get("mother"):
                    mothers[e["mother"]] = merge_refs(mothers.get(e["mother"], []) + (e.get("refs") or []))
                for s in e.get("spouses") or []:
                    spouses[s] = merge_refs(spouses.get(s, []) + (e.get("refs") or []))
            for s in e.get("spouses") or []:
                if s == nid:
                    spouses[e["child"]] = merge_refs(spouses.get(e["child"], []) + (e.get("refs") or []))
            if e.get("father") == nid or e.get("mother") == nid:
                children[e["child"]] = merge_refs(children.get(e["child"], []) + (e.get("refs") or []))
        return fathers, mothers, spouses, children

    def family_maps(nd):
        parent_set, child_set = {}, {}
        for e in edges:
            if e.get("child") == nd["id"]:
                if e.get("father"):
                    parent_set[e["father"]] = True
                if e.get("mother"):
                    parent_set[e["mother"]] = True
            if e.get("father") == nd["id"] or e.get("mother") == nd["id"]:
                child_set[e["child"]] = True

        def kids_of(pid):
            m = {}
            for e in edges:
                if e.get("father") == pid or e.get("mother") == pid:
                    m[e["child"]] = merge_refs(m.get(e["child"], []) + (e.get("refs") or []))
            return m

        def parents_of(pid):
            m = {}
            for e in edges:
                if e.get("child") == pid:
                    if e.get("father"):
                        m[e["father"]] = merge_refs(m.get(e["father"], []) + (e.get("refs") or []))
                    if e.get("mother"):
                        m[e["mother"]] = merge_refs(m.get(e["mother"], []) + (e.get("refs") or []))
            return m

        def absorb(into, frm):
            for k, v in frm.items():
                into[k] = merge_refs(into.get(k, []) + v)

        sibs, grandkids, grandps, aunts, nieces, cousins = {}, {}, {}, {}, {}, {}
        for pid in parent_set:
            absorb(sibs, kids_of(pid))
            absorb(grandps, parents_of(pid))
        sibs.pop(nd["id"], None)
        for c in child_set:
            absorb(grandkids, kids_of(c))
        for gid in grandps:
            gk = kids_of(gid)
            for c, refs in gk.items():
                if c not in parent_set:
                    aunts[c] = merge_refs(aunts.get(c, []) + refs)
        for s in sibs:
            absorb(nieces, kids_of(s))
        for a in aunts:
            absorb(cousins, kids_of(a))
        for m in (grandkids, grandps, aunts, nieces, cousins):
            m.pop(nd["id"], None)
        for p in parent_set:
            grandkids.pop(p, None)
            aunts.pop(p, None)
            nieces.pop(p, None)
            cousins.pop(p, None)
        for c in child_set:
            nieces.pop(c, None)
            cousins.pop(c, None)
            aunts.pop(c, None)
        for s in sibs:
            cousins.pop(s, None)
        return sibs, grandkids, grandps, aunts, nieces, cousins

    fathers, mothers, spouses, children = relations(node["id"])
    sibs, grandkids, grandps, aunts, nieces, cousins = family_maps(node)
    sections = [
        ("Parents", fam_list(fathers) + fam_list(mothers)),
        ("Siblings", fam_list(sibs)),
        ("Spouse(s)", fam_list(spouses)),
        ("Children", fam_list(children)),
        ("Grandchildren", fam_list(grandkids)),
        ("Grandparents", fam_list(grandps)),
        ("Aunts &amp; Uncles", fam_list(aunts)),
        ("Nieces &amp; Nephews", fam_list(nieces)),
        ("Cousins", fam_list(cousins)),
    ]
    html = "<h3>Family</h3>"
    any_sec = False
    for title, body in sections:
        if not body:
            continue
        any_sec = True
        html += "<h4>" + title + "</h4>" + body
    if not any_sec:
        html += "<p>No family connections recorded in the genealogies for this person.</p>"
    return html


def people_events_html(idx, people_rows, story_entries, timeline_entries, bible_books):
    """Events of one person's life for a people static page: the old
    Life timeline content in a plain list — timeline entries whose
    KeyPersons names the person (aggregate order), then stories whose
    KeyPeople names the person (canonical book order via the story's
    first RelatedBook). Exact token matches only, same rule as the SPA."""
    name = (people_rows[idx].get("Name") or "").strip()
    items = []
    for e in timeline_entries:
        row = e["row"]
        if name in split_tokens(row.get("KeyPersons")):
            items.append(("timeline", e["slug"], (row.get("Title") or "").strip(),
                          (row.get("ScriptureReference") or "").strip()))
    order = {b["name"]: k for k, b in enumerate(bible_books)}
    scored = []
    for e in story_entries:
        row = e["row"]
        if name in split_tokens(row.get("KeyPeople")):
            toks = split_tokens(row.get("RelatedBooks"))
            scored.append((order.get(toks[0], 999) if toks else 999, e["idx"], e))
    scored.sort(key=lambda t: (t[0], t[1]))
    for _, _, e in scored:
        row = e["row"]
        items.append(("story", e["slug"], (row.get("Story") or "").strip(),
                      (row.get("Scripture") or "").strip()))
    if not items:
        return "<h3>Events</h3><p>No events recorded for this person yet.</p>"

    def item_html(it):
        kind, slug, title, ref = it
        href = "../../stories/%s/" % esc(slug) if kind == "story" else "../../timeline/%s/" % esc(slug)
        h = '<li><a href="%s">%s</a>' % (href, esc(title))
        if ref:
            h += ' <span class="gen-refs">(' + linkify_scripture_refs(ref) + ")</span>"
        return h + "</li>"

    first, rest = items[:50], items[50:]
    html = "<h3>Events</h3>"
    html += "<p class='page-intro'>Timeline events in timeline order, then Bible stories in canonical book order.</p>"
    html += "<ol>" + "".join(item_html(it) for it in first) + "</ol>"
    if rest:
        html += '<details><summary>Show more (50 of %d)</summary><ol>' % len(items)
        html += "".join(item_html(it) for it in rest) + "</ol></details>"
    return html


def people_places_html(idx, people_rows, story_entries, timeline_entries, bible_books, place_slugs):
    """Places for one people static page, porting the SPA section:
    timeline entries whose KeyPersons names the person combined with
    those entries' Places, plus stories whose KeyPeople names the
    person combined with the story's Place. Grouped by place in order
    of first appearance; under each place, the events that put the
    person there, each with its linked Scripture. Places from the
    profile's own Places field with no derived event are listed
    plainly at the end, with no purpose claimed. A place name with no
    matching place entry renders as plain text, never a broken link."""
    name = (people_rows[idx].get("Name") or "").strip()
    groups = []
    by_name = {}

    def add_event(pname, kind, slug, title, ref):
        if pname not in by_name:
            by_name[pname] = []
            groups.append(pname)
        by_name[pname].append((kind, slug, title, ref))

    for e in timeline_entries:
        row = e["row"]
        if name in split_tokens(row.get("KeyPersons")):
            for pname in split_tokens(row.get("Places")):
                add_event(pname, "timeline", e["slug"], (row.get("Title") or "").strip(),
                          (row.get("ScriptureReference") or "").strip())
    order = {b["name"]: k for k, b in enumerate(bible_books)}
    scored = []
    for e in story_entries:
        row = e["row"]
        if name in split_tokens(row.get("KeyPeople")):
            toks = split_tokens(row.get("RelatedBooks"))
            scored.append((order.get(toks[0], 999) if toks else 999, e["idx"], e))
    scored.sort(key=lambda t: (t[0], t[1]))
    for _, _, e in scored:
        row = e["row"]
        for pname in split_tokens(row.get("Place")):
            add_event(pname, "story", e["slug"], (row.get("Story") or "").strip(),
                      (row.get("Scripture") or "").strip())

    def place_name_html(pname):
        slug = place_slugs.get(pname)
        if slug:
            return '<a href="../../places/%s/">%s</a>' % (esc(slug), esc(pname))
        return esc(pname)

    def event_html(it):
        kind, slug, title, ref = it
        href = "../../stories/%s/" % esc(slug) if kind == "story" else "../../timeline/%s/" % esc(slug)
        h = '<li><a href="%s">%s</a>' % (href, esc(title))
        if ref:
            h += ' <span class="gen-refs">(' + linkify_scripture_refs(ref) + ")</span>"
        return h + "</li>"

    html = "<h3>Places</h3>"
    for pname in groups:
        html += "<h4>" + place_name_html(pname) + "</h4><ul>"
        html += "".join(event_html(it) for it in by_name[pname]) + "</ul>"
    others = [p for p in split_tokens(people_rows[idx].get("Places")) if p not in by_name]
    if others:
        html += "<h4>Other places named in this profile</h4><ul>"
        html += "".join("<li>" + place_name_html(p) + "</li>" for p in others) + "</ul>"
    if not groups and not others:
        html += "<p>No places recorded for this person yet.</p>"
    return html


ERA_CIVILIZATIONS = {
    "Primeval / Patriarchs": ["Egypt", "Canaan", "Elam", "Babylon", "Israel", "Amorites", "Hivites", "Perizzites", "Jebusites", "Girgashites", "Midianites", "Ishmaelites", "Amalekites", "Cush", "Kenites", "Kenizzites", "Horites", "Kadmonites", "Rephaim", "Nephilim"],
    "Exodus and Wilderness": ["Egypt", "Canaan", "Phoenicia", "Hittite Empire", "Amorites", "Hivites", "Perizzites", "Jebusites", "Girgashites", "Midianites", "Ishmaelites", "Amalekites", "Anakim", "Edom", "Moab", "Ammon", "Elam", "Cush", "Israel", "Kenites", "Kenizzites", "Rephaim", "Nephilim"],
    "Conquest and Judges": ["Egypt", "Canaan", "Philistia", "Phoenicia", "Hittite Empire", "Aram", "Amorites", "Hivites", "Perizzites", "Jebusites", "Girgashites", "Midianites", "Ishmaelites", "Amalekites", "Anakim", "Geshurites", "Maacathites", "Moab", "Ammon", "Edom", "Elam", "Cush", "Israel", "Judah", "Kenites", "Kenizzites", "Rephaim", "Lydia"],
    "United Monarchy": ["Egypt", "Canaan", "Philistia", "Phoenicia", "Aram", "Moab", "Ammon", "Edom", "Elam", "Cush", "Israel", "Judah", "Amalekites", "Geshurites", "Maacathites", "Kenites", "Rephaim", "Jebusites", "Lydia", "Libya", "Put", "Sheba", "Arabia"],
    "Divided Monarchy": ["Egypt", "Philistia", "Phoenicia", "Aram", "Moab", "Ammon", "Edom", "Assyria", "Babylon", "Greece", "Rome", "Elam", "Cush", "Israel", "Judah", "Samaritans", "Amalekites", "Maacathites", "Media", "Lydia", "Libya", "Put", "Sheba", "Arabia", "Avites", "Cuthah", "Sepharvaim"],
    "Exile": ["Egypt", "Philistia", "Phoenicia", "Babylon", "Persia", "Greece", "Rome", "Elam", "Cush", "Israel", "Judah", "Samaritans", "Moab", "Ammon", "Edom", "Media", "Lydia", "Libya", "Put", "Sheba", "Arabia"],
    "Return and Second Temple": ["Egypt", "Phoenicia", "Persia", "Greece", "Rome", "Cush", "Israel", "Judah", "Samaritans", "Moab", "Ammon", "Edom", "Libya", "Put", "Sheba", "Arabia", "Parthians", "Galatians"],
    "Life of Christ": ["Rome", "Parthians", "Arabia", "Sheba", "Cush", "Galatians", "Israel", "Judah", "Samaritans"],
    "Early Church": ["Rome", "Parthians", "Arabia", "Sheba", "Cush", "Galatians", "Israel", "Judah", "Samaritans", "Alexandrians", "Cappadocians", "Cilicians", "Cretans", "Cypriots", "Cyrenians", "Lycaonians", "Mesopotamians", "Pamphylians", "Phrygians", "Pontians", "Scythians", "Syrophoenicians"],
}


def people_civ_html(idx, people_rows, civ_entries, civ_slugs, peoples_entries=None, peoples_slugs=None):
    """'Civilizations, Nations & Tribes' for one people static page,
    porting the SPA section: 'Of their time' reuses the
    ERA_CIVILIZATIONS table (era-level contemporaries only — never
    peoples the person personally met or lived under), and 'Connected
    with this person' lists civilizations whose RelatedPeople names
    the person exactly. A civilization in both groups appears once,
    in the connected group. Tribe entries now live in the People Groups
    collection; both collections are searched, so moved names link to
    their people-group pages and remaining names to civilization pages."""
    row = people_rows[idx]
    era = (row.get("TimelineEra") or "").strip()
    name = (row.get("Name") or "").strip()
    connected = []
    for e in civ_entries:
        if name in split_tokens(e["row"].get("RelatedPeople")):
            connected.append((e["row"].get("Civilization") or "").strip())
    for e in (peoples_entries or []):
        if name in split_tokens(e["row"].get("RelatedPeople")):
            connected.append((e["row"].get("PeopleGroup") or "").strip())
    conn_set = set(connected)

    def civ_name_html(civ_name):
        slug = civ_slugs.get(civ_name)
        if slug:
            return '<a href="../../civilizations/%s/">%s</a>' % (esc(slug), esc(civ_name))
        slug = (peoples_slugs or {}).get(civ_name)
        if slug:
            return '<a href="../../peoples/%s/">%s</a>' % (esc(slug), esc(civ_name))
        return esc(civ_name)

    html = "<h3>Civilizations, Nations &amp; Tribes</h3>"
    html += "<h4>Of their time</h4>"
    civs = ERA_CIVILIZATIONS.get(era)
    if not era or not civs:
        html += "<p>No era recorded for this person yet.</p>"
    else:
        html += "<p>Civilizations and peoples of the %s era. These shared the person's era — they are not necessarily peoples this person met or lived under.</p>" % esc(era)
        rest = [n for n in civs if n not in conn_set]
        if not rest:
            html += "<p>Every civilization of this era is listed under Connected with this person.</p>"
        else:
            html += "<ul>" + "".join("<li>" + civ_name_html(n) + "</li>" for n in rest) + "</ul>"
    html += "<h4>Connected with this person</h4>"
    if not connected:
        html += "<p>No civilizations or nations are directly linked to this person yet.</p>"
    else:
        html += "<ul>" + "".join("<li>" + civ_name_html(n) + "</li>" for n in connected) + "</ul>"
    return html


def people_verses_html(verses):
    """Verses mentioning this person, from the Node-computed verse list
    (same linker as the live reader). Batched: first 100 chips, the
    rest behind a <details> block (the no-JS equivalent of Show more)."""
    html = "<h3>Verses mentioning this person</h3>"
    if not verses:
        return html + "<p>No other verses indexed for this person yet.</p>"

    def chip(v):
        return '<a class="chip" href="%s/#/bible/%s/%s?v=%s">%s %s:%s</a>' % (
            SITE_URL, esc(v["slug"]), v["chapter"], v["verse"],
            esc(v["book"]), v["chapter"], v["verse"])

    first, rest = verses[:100], verses[100:]
    html += '<div class="chips">' + "".join(chip(v) for v in first) + "</div>"
    if rest:
        html += '<details><summary>Show more (100 of %d)</summary><div class="chips">' % len(verses)
        html += "".join(chip(v) for v in rest) + "</div></details>"
    return html


def entry_page(e, glob, home, quizzes_by_course, people_extra=None):
    row = e["row"]
    coll = e["coll"]
    title = e["primary"]
    url = "%s/%s/%s/" % (SITE_URL, coll, e["slug"])
    desc = ""
    for f in SNIPPET_FIELDS:
        v = row.get(f) or ""
        if isinstance(v, list):
            v = "; ".join(str(x) for x in v)
        v = v.strip()
        # A field whose value IS the title (stories: "Story" == the title)
        # is not a description; skip it so the page never gets a one-word
        # meta description.
        if v and v != title:
            desc = plain_text(v)
            if len(desc) > 160:
                desc = desc[:157].rsplit(" ", 1)[0] + "…"
            break
    if not desc:
        desc = "Hope Anchored in Christ — a Bible study site anchored on Hebrews 6:19."
    parts = []
    img = (row.get("Image") or "").strip()
    if img:
        fig = '<figure class="nature-figure"><img src="../../%s" alt="%s">' % (
            esc(img.lstrip("/")), esc(title))
        cap = (row.get("ImageCredit") or "").strip()
        if cap:
            fig += "<figcaption>" + esc(cap)
            if (row.get("ImageSource") or "").strip():
                fig += ' <a href="%s" target="_blank" rel="noopener">Source</a>' % esc(row["ImageSource"])
            fig += "</figcaption>"
        fig += "</figure>"
        parts.append(fig)
    prose = []
    meta = []
    for field, v in row.items():
        if field == e["primary"]:
            continue  # title already shown above
        if coll == "wordstudies" and field == "Word":
            continue  # shown in the heading
        if field in SKIP_FIELDS or field in VERIF_FIELDS:
            continue
        if field in STUDY_FIELDS or field == "StudyIntroduction":
            continue
        if isinstance(v, list):
            v = "; ".join(str(x) for x in v)
        v = "" if v is None else str(v)
        if not v.strip():
            continue
        if field == "Group" and v == "No":
            continue  # journeys: individuals carry Group "No"; don't show it
        (prose if is_prose_field(field, v) else meta).append(field)
    body = "\n".join(parts) + '<div class="detail detail-article">'
    for i, field in enumerate(prose):
        v = row[field]
        if isinstance(v, list):
            v = "; ".join(str(x) for x in v)
        rv = render_entry_field(field, "" if v is None else str(v), coll, glob, home)
        block = rv.startswith(("<ul", "<ol", "<p"))  # Lessons/Steps/Questions/Response/DetailedAnswer render as blocks
        if i == 0:
            body += rv if block else '<p class="detail-lede">' + rv + '</p>'
        else:
            body += '<h3>' + esc(label(field)) + '</h3>' + (rv if block else '<p>' + rv + '</p>')
    if meta:
        body += '<div class="detail-meta"><h3>Details</h3>'
        for field in meta:
            v = row[field]
            if isinstance(v, list):
                v = "; ".join(str(x) for x in v)
            body += '<div class="meta-line"><span class="meta-label">' + esc(label(field)) + ':</span> ' + render_entry_field(field, "" if v is None else str(v), coll, glob, home) + '</div>'
        body += '</div>'
    body += verification_box(row)
    if coll == "promises":
        if not (row.get("Condition") or "").strip():
            body += '<p class="promise-note"><strong>Condition:</strong> None stated in Scripture.</p>'
        if not (row.get("Fulfillment") or "").strip():
            body += '<p class="promise-note"><strong>Fulfillment:</strong> Not stated in Scripture for this promise.</p>'
    if coll == "people" and people_extra is not None:
        body += people_extra
    if any((row.get(f) or "").strip() for f in STUDY_FIELDS):
        body += '<div class="study">'
        intro = (row.get("StudyIntroduction") or "").strip()
        if intro:
            body += '<div class="study-intro">' + render_markdown(intro) + "</div>"
        for f in STUDY_FIELDS:
            v = (row.get(f) or "").strip()
            if not v:
                continue
            body += '<details class="study-section"><summary>%s</summary><div class="study-body">%s</div></details>' % (
                esc(STUDY_LABELS[f]), render_markdown(v))
        body += "</div>"
    if coll == "courses":
        qs = quizzes_by_course.get(title, [])
        if qs:
            body += "<h3>Quizzes for this course</h3><ul>" + "".join(
                '<li><a href="../../#/quizzes/play/%s">%s</a></li>' % (quote(q), esc(q))
                for q in qs) + "</ul>"
    body += "</div>"
    return """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} | Hope Anchored in Christ</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Hope Anchored in Christ">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{site}/assets/banner.jpg?v={banner_v}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="{site}/assets/banner.jpg?v={banner_v}">
{jsonld}
{theme_script}
<link rel="stylesheet" href="../../assets/style.css">
</head>
<body>
{header}
<main class="content">
<a class="back-link" href="../../#/{coll}">&larr; All {label}</a>
<h1>{title}</h1>
{maplink}
{body}
<p><a class="btn" href="../../#/{coll}/{idx}">View on the full site &rarr;</a></p>
</main>
{footer}
</body>
</html>
""".format(title=esc(title), desc=esc(desc), url=url, site=SITE_URL,
           banner_v=BANNER_V, header=HEADER.format(banner_v=BANNER_V),
           coll=coll, label=esc(e["label"]), body=body, idx=e["idx"], footer=FOOTER,
           theme_script=THEME_SCRIPT,
           maplink=('<p><a class="btn" href="../../#/atlas?place=%d">View on map &rarr;</a></p>' % e["idx"]) if coll == "places" else "",
           jsonld=entry_jsonld(title, desc, url, coll, row))


def generate_entries():
    global BIBLE_BOOKS
    BIBLE_BOOKS = load_bible_books()
    colls = load_collections()
    entries, glob, home = build_entry_index(colls)
    quizzes = []
    try:
        quizzes = json.load(open(os.path.join(ROOT, "content", "quizzes.json"),
                                 encoding="utf-8"))
    except FileNotFoundError:
        pass
    qbc = {}
    for q in quizzes:
        c = (q.get("Course") or "").strip()
        quiz = (q.get("Quiz") or "").strip()
        if c and quiz and quiz not in qbc.setdefault(c, []):
            qbc[c].append(quiz)
    urls = []
    for e in entries:
        out_dir = os.path.join(ROOT, e["coll"], e["slug"])
        os.makedirs(out_dir, exist_ok=True)
        with open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8") as fh:
            fh.write(entry_page(e, glob, home, qbc))
        urls.append("%s/%s/%s/" % (SITE_URL, e["coll"], e["slug"]))
    print("entries: %d static pages across %d collections" % (
        len(entries), len({e["coll"] for e in entries})))
    return urls


def main():
    posts_dir = os.path.join(ROOT, "content", "posts")
    posts = []
    for fname in sorted(os.listdir(posts_dir)):
        if not fname.endswith(".md"):
            continue
        slug, fm, body = parse_post(os.path.join(posts_dir, fname))
        desc = description_for(body)
        posts.append((slug, fm, body, desc))
        print("post: blog/%s/ (%s)" % (slug, fm.get("title", slug)))
    # Series navigation: posts sharing a `series` frontmatter name, ordered
    # by numeric `part` (a post without a part sorts first).
    def part_no(fm):
        try:
            return int(fm.get("part") or 0)
        except ValueError:
            return 0
    series_groups = {}
    for slug, fm, body, desc in posts:
        if fm.get("series"):
            series_groups.setdefault(fm["series"], []).append((slug, fm))
    series_navs = {}
    for name, members in series_groups.items():
        members.sort(key=lambda sf: (part_no(sf[1]), sf[1].get("date", "")))
        for i, (slug, fm) in enumerate(members):
            bits = []
            if i > 0:
                bits.append("&larr; Previous part: <a href=\"../%s/\">%s</a>" % (
                    members[i - 1][0], esc(members[i - 1][1].get("title", members[i - 1][0]))))
            if i < len(members) - 1:
                bits.append("Next part: <a href=\"../%s/\">%s</a> &rarr;" % (
                    members[i + 1][0], esc(members[i + 1][1].get("title", members[i + 1][0]))))
            if bits:
                series_navs[slug] = "<p class=\"post-meta\">" + " &nbsp;|&nbsp; ".join(bits) + "</p>"
    for slug, fm, body, desc in posts:
        out_dir = os.path.join(ROOT, "blog", slug)
        os.makedirs(out_dir, exist_ok=True)
        with open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8") as fh:
            fh.write(post_page(slug, fm, render_markdown(body), desc, series_navs.get(slug, "")))
    # Listing page for crawlers (and anyone landing on /blog/ directly).
    items = "".join(
        '<p><a href="./%s/">%s</a><br><span class="meta">%s</span></p>\n' % (
            slug, esc(fm.get("title", slug)),
            esc(" · ".join(b for b in [fm.get("date", ""), fm.get("category", "")] if b)))
        for slug, fm, *_ in posts)
    listing = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Blog | Hope Anchored in Christ</title>
<meta name="description" content="Reflections and studies from the anchored story.">
<link rel="canonical" href="{site}/blog/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Hope Anchored in Christ">
<meta property="og:title" content="Blog | Hope Anchored in Christ">
<meta property="og:description" content="Reflections and studies from the anchored story.">
<meta property="og:url" content="{site}/blog/">
<meta property="og:image" content="{site}/assets/banner.jpg?v={banner_v}">
{theme_script}
<link rel="stylesheet" href="../assets/style.css">
</head>
<body>
{header}
<main class="content">
<h1>Blog</h1>
<p class="page-intro">Reflections and studies from the anchored story.</p>
{items}
<p><a class="btn" href="../#/">Visit the full site &rarr;</a></p>
</main>
{footer}
</body>
</html>
""".format(site=SITE_URL, banner_v=BANNER_V,
           header=HEADER.format(banner_v=BANNER_V).replace("../../", "../"),
           items=items, footer=FOOTER, theme_script=THEME_SCRIPT)
    blog_dir = os.path.join(ROOT, "blog")
    os.makedirs(blog_dir, exist_ok=True)
    with open(os.path.join(blog_dir, "index.html"), "w", encoding="utf-8") as fh:
        fh.write(listing)
    print("listing: blog/")
    entry_urls = generate_entries()
    # Sitemap: only addresses that exist as real files (the app shell root,
    # the blog listing, and the static post pages). Hash routes are not
    # separate pages and must not appear here.
    urls = [(SITE_URL + "/", None), (SITE_URL + "/blog/", None)]
    urls += [("%s/blog/%s/" % (SITE_URL, slug), fm.get("date"))
             for slug, fm, *_ in posts]
    urls += [(u, None) for u in entry_urls]
    sm = ['<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for url, lastmod in urls:
        sm.append("  <url><loc>%s</loc>%s</url>" % (
            url, "<lastmod>%s</lastmod>" % lastmod if lastmod else ""))
    sm.append("</urlset>")
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8") as fh:
        fh.write("\n".join(sm) + "\n")
    with open(os.path.join(ROOT, "robots.txt"), "w", encoding="utf-8") as fh:
        fh.write("User-agent: *\nAllow: /\n\nSitemap: %s/sitemap.xml\n" % SITE_URL)
    print("sitemap: %d urls, robots.txt written" % len(urls))


if __name__ == "__main__":
    main()
