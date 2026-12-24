"""Convert Meni's course notes (bguspl.github.io markdown) into HTML fragments.

Input : content/meni-notes/*.md, content/meni-ps/**/*.md, content/meni-images/*
Output: assets/meni/<slug>.html   (one fragment per document; every heading has id "<slug>--<anchor>")
        assets/meni/img/*          (only images that are referenced)
        src/data/meniIndex.js      (title + heading list per document, used for topic sync)
Run from the repo root: python3 scripts/meni.py
"""
import json, os, re, shutil, urllib.parse
import markdown
from markdown.extensions.toc import slugify

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG_SRC = os.path.join(ROOT, "content/meni-images")
OUT = os.path.join(ROOT, "assets/meni")
IMG_OUT = os.path.join(OUT, "img")

# external images that also exist in the repo's image folder
EXTERNAL_LOCAL = {
    "StringQueueStack.jpg": "StringQueueStack.jpg",
    "TCP_UDP_headers.JPG": "TCP_UDP_headers.JPG",
    "800px-IP_stack_connections.svg.png": "IP_stack_connections.png",
}

DOCS = {
    # notes
    "course-overview": "content/meni-notes/course-overview.md",
    "runtime-environments": "content/meni-notes/runtime-environments.md",
    "stack-heap-gc": "content/meni-notes/stack-heap-gc.md",
    "cpp-pointers": "content/meni-notes/cpp-pointers.md",
    "cpp-resources": "content/meni-notes/cpp-resources.md",
    "cpp-oop": "content/meni-notes/cpp-oop.md",
    "generics": "content/meni-notes/generics.md",
    "testing": "content/meni-notes/testing.md",
    "procs-threads-and-fibers": "content/meni-notes/procs-threads-and-fibers.md",
    "thread-safety1": "content/meni-notes/thread-safety1.md",
    "thread-safety2": "content/meni-notes/thread-safety2.md",
    "liveliness-and-performance": "content/meni-notes/liveliness-and-performance.md",
    "communication-overview": "content/meni-notes/communication-overview.md",
    "networks": "content/meni-notes/networks.md",
    "application-level-proto": "content/meni-notes/application-level-proto.md",
    "reactor": "content/meni-notes/reactor.md",
    "cis": "content/meni-notes/cis.md",
    "persistence": "content/meni-notes/persistence.md",
    "sql-python": "content/meni-notes/sql-python.md",
    # practical sessions (tutorials)
    "ps01-linux": "content/meni-ps/archive/PracticalSession01.Linux.md",
    "ps01-hello": "content/meni-ps/archive/PracticalSession01.HelloWorld.md",
    "ps01-makefile": "content/meni-ps/archive/PracticalSession01.Makefile.md",
    "ps01-types": "content/meni-ps/archive/PracticalSession01.CPPTypes.md",
    "ps02": "content/meni-ps/archive/PracticalSession02.md",
    "ps03": "content/meni-ps/PracticalSession03.md",
    "ps04": "content/meni-ps/PracticalSession04.md",
    "ps05": "content/meni-ps/archive/PracticalSession05.md",
    "ps06": "content/meni-ps/archive/PracticalSession06.md",
    "ps07": "content/meni-ps/archive/PracticalSession07.md",
    "ps08": "content/meni-ps/archive/PracticalSession08.md",
    "ps09": "content/meni-ps/PracticalSession09.md",
    "ps10": "content/meni-ps/PracticalSession10.md",
    "ps11": "content/meni-ps/archive/PracticalSession11.md",
    "ps12": "content/meni-ps/PracticalSession12.md",
    "ps13": "content/meni-ps/PracticalSession13.md",
}


PLAIN = {"ps01-linux", "ps01-hello", "ps01-makefile", "ps01-types", "ps02", "ps05", "ps06", "ps07", "ps08", "ps11"}
CODE_START = re.compile(r"^\s|;\s*$|[{}]\s*$|^\s*(#include|//|/\*|\*|@|}|{|import |package |public |private |protected |class |int |void |return |for ?\(|while ?\(|if ?\(|std::|g\+\+|make|\$ )")


def codey(line):
    return bool(line.strip()) and bool(CODE_START.search(line)) and not prosey(line)


def prosey(line):
    t = line.strip()
    return len(t.split()) >= 6 and t[:1].isupper() and not re.search(r"[;{}]\s*$", t)


def plain_to_md(text):
    """Old wiki dumps: no markup. Code blocks follow a 'download'/'downloadtoggle' line, optionally with 'N lines ...'."""
    lines = text.replace("\r", "").split("\n")
    out, i, n, first = [], 0, len(lines), True
    while i < n:
        l = lines[i].rstrip()
        t = l.strip()
        if not t:
            out.append(""); i += 1; continue
        if first:
            out += ["# " + t, ""]; first = False; i += 1; continue
        if t in ("download", "downloadtoggle", "toggle", "downloadtoggle download"):
            i += 1
            cnt = None
            if i < n:
                m = re.match(r"^(\d+) lines \.\.\.$", lines[i].strip())
                if m:
                    cnt = int(m.group(1)); i += 1
            code = []
            if cnt:
                code = lines[i:i + cnt + 1]; i += cnt + 1
                while i < n and lines[i].strip() and codey(lines[i]) and not prosey(lines[i]):
                    code.append(lines[i]); i += 1
            else:
                while i < n and (codey(lines[i]) or (not lines[i].strip() and i + 1 < n and codey(lines[i + 1]))):
                    code.append(lines[i]); i += 1
            while code and not code[-1].strip():
                code.pop()
            out += ["", "```", *[c.rstrip() for c in code], "```", ""]
            continue
        words = t.split()
        heading = (len(t) <= 70 and len(words) <= 9 and not re.search(r"[.,;]$", t) and not codey(l)
                   and t[:1].isalnum() and i + 1 < n and lines[i + 1].strip() != "")
        if heading:
            out += ["", "### " + t, ""]
        else:
            if t.startswith("#"):
                t = "\\" + t
            out += [t, ""]
        i += 1
    return "\n".join(out)


def clean_md(src):
    src = re.sub(r"\{%\s*(end)?raw\s*%\}", "", src)          # jekyll raw tags
    src = re.sub(r"^\{:[^}]*\}\s*$", "", src, flags=re.M)     # kramdown attribute lines
    src = re.sub(r"\\\(|\\\)", "", src)                       # stray mathjax delimiters
    # headings like "### *The LifeCycle of an Object**" -> balance the asterisks
    src = re.sub(r"^(#+\s*)\*([^*][^\n]*?)\*\*\s*$", r"\1**\2**", src, flags=re.M)
    # make sure a blank line precedes lists/fences so python-markdown sees them
    src = re.sub(r"([^\n])\n(```|\* |- |\d+\. )", r"\1\n\n\2", src)
    return src


used_images = set()


def safe_name(name):
    return re.sub(r"[^A-Za-z0-9._-]", "_", name)


def fix_img(m):
    alt, url = m.group(1), m.group(2).strip()
    title = ""
    mt = re.match(r'(\S+)\s+"([^"]*)"', url)
    if mt:
        url, title = mt.group(1), mt.group(2)
    base = urllib.parse.unquote(url.split("/")[-1])
    local = None
    if url.startswith("../images/") or url.startswith("images/") or "/" not in url:
        local = base
    elif base in EXTERNAL_LOCAL:
        local = EXTERNAL_LOCAL[base]
    if local:
        if local == "array.pngarray.png":
            local = "array.png"
        if os.path.exists(os.path.join(IMG_SRC, local)):
            used_images.add(local)
            url = "assets/meni/img/" + safe_name(local)
    t = f' "{title}"' if title else ""
    return f"![{alt}]({url}{t})"


def heading_text(html):
    return re.sub(r"<[^>]+>", "", html).replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", '"').replace("&#39;", "'").strip()


def convert(slug, path):
    with open(os.path.join(ROOT, path), encoding="utf-8") as f:
        raw = f.read()
    src = plain_to_md(raw) if slug in PLAIN else clean_md(raw)
    src = re.sub(r"!\[([^\]]*)\]\(([^)]*(?:\([^)]*\)[^)]*)?)\)", fix_img, src)
    md = markdown.Markdown(
        extensions=["fenced_code", "tables", "footnotes", "codehilite", "sane_lists", "attr_list", "md_in_html"],
        extension_configs={
            "codehilite": {"guess_lang": False, "css_class": "hl"},
            "footnotes": {"UNIQUE_IDS": True},
        },
    )
    html = md.convert(src)
    # ids for headings: <slug>--<anchor>, unique within the doc
    seen = {}
    heads = []

    def add_id(m):
        lvl, attrs, inner = m.group(1), m.group(2), m.group(3)
        text = heading_text(inner)
        a = slugify(text, "-") or "section"
        if a in seen:
            seen[a] += 1
            a = f"{a}-{seen[a]}"
        else:
            seen[a] = 0
        hid = f"{slug}--{a}"
        heads.append({"id": hid, "lvl": int(lvl), "t": text})
        attrs = re.sub(r'\s*id="[^"]*"', "", attrs)
        return f'<h{lvl} id="{hid}"{attrs}>{inner}</h{lvl}>'

    html = re.sub(r"<h([1-6])([^>]*)>(.*?)</h\1>", add_id, html, flags=re.S)
    # links: keep external, neutralize links into the original site
    html = re.sub(r'href="(?!https?:|#|mailto:)([^"]*)"', lambda m: f'href="https://bguspl.github.io/{m.group(1).lstrip("./")}"', html)
    html = html.replace("<a href=\"http", "<a target=\"_blank\" rel=\"noopener\" href=\"http")
    html = re.sub(r"<img ", '<img loading="lazy" ', html)
    title = heads[0]["t"] if heads else slug
    with open(os.path.join(OUT, slug + ".html"), "w", encoding="utf-8") as f:
        f.write(html)
    return {"title": title, "heads": heads}


def main():
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    os.makedirs(IMG_OUT)
    index = {}
    for slug, path in DOCS.items():
        index[slug] = convert(slug, path)
    for name in sorted(used_images):
        shutil.copy(os.path.join(IMG_SRC, name), os.path.join(IMG_OUT, safe_name(name)))
    with open(os.path.join(ROOT, "src/data/meniIndex.js"), "w", encoding="utf-8") as f:
        f.write("// generated by scripts/meni.py — do not edit\nexport const MENI = " + json.dumps(index, ensure_ascii=False, indent=0) + ";\n")
    print(f"{len(index)} docs, {sum(len(v['heads']) for v in index.values())} headings, {len(used_images)} images")


if __name__ == "__main__":
    main()
