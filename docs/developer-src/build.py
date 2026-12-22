"""Builds the developer section of the store theme.

    python docs/developer-src/build.py [--check]

pages/<id>.md + samples/* + diagrams/*.html  ->  snippets/zs-dd-<id>.liquid,
sections/zs-dev-docs.liquid and templates/page.dev-<id>.json.
Edit the files here, never the built snippets. --check builds in memory and
fails when a built file is out of date. Needs: pip install markdown-it-py pygments
"""
import html
import json
import os
import re
import sys

from markdown_it import MarkdownIt
from pygments.lexers import get_lexer_by_name
from pygments.token import Token

HERE = os.path.dirname(os.path.abspath(__file__))
THEME = os.path.dirname(os.path.dirname(HERE))
NAV = [
    ("Start here", [("home", "Overview"), ("quickstart", "Your first program"),
                    ("tutorial", "A complete program"), ("test-without-exo", "Test without an EXO"),
                    ("sign-in", "Player sign-in")]),
    ("Build", [("capture-cv", "Scripts and computer vision"), ("add-exo", "Add EXO to your program"),
               ("porting", "Porting guide"), ("testing", "Errors and reconnecting"),
               ("packaging", "Packaging and publishing")]),
    ("Reference", [("api-python", "Python"), ("api-js", "JavaScript"), ("api-c", "C"), ("api-cpp", "C++"),
                   ("api-csharp", "C#"), ("api-gpc-gcv", "GPC and GCV")]),
    ("More", [("downloads", "Downloads"), ("support", "Support")]),
]
ORDER = [p for _, g in NAV for p in g]
OLD = {"why-exo": "home"}                  # old addresses: the template stays and shows another page
LABEL = {"py": "python", "mjs": "javascript", "js": "javascript", "c": "c", "cpp": "cpp", "cs": "csharp",
         "gpc": "c", "html": "html", "cmake": "cmake"}


def url(p):
    p, _, frag = p.partition("#")
    if p == "home":
        u = "/pages/developers"
    elif p == "tutorial":
        u = "/pages/developer-tutorial"
    elif p == "trusted":
        u = "/pages/trusted-developers"
    elif p == "manual":
        u = "/pages/exo-studio?view=studio-manual"
    elif p == "studio-tutorials":
        u = "/pages/exo-studio?view=studio-tutorials"
    elif p == "studio":
        u = "/pages/exo-studio"
    else:
        assert p in dict(ORDER), "no page " + p
        u = "/pages/developers?view=dev-" + p
    return u + ("#" + frag if frag else "")


def read(*p):
    with open(os.path.join(HERE, *p), encoding="utf-8") as f:
        return f.read()


def sample(spec):
    """name or name#region: the text shown on the page (region marks removed)."""
    name, _, region = spec.partition("#")
    lines = read("samples", name).rstrip("\n").split("\n")
    out, on = [], not region
    for ln in lines:
        m = re.match(r"\s*(?:#|//): ?(\w+)$", ln)
        if m:
            if region:
                on = m.group(1) == region
            continue
        if on:
            out.append(ln)
    text = "\n".join(out).strip("\n")
    assert text, "empty sample " + spec
    return re.sub(r"\n{4,}", "\n\n\n", text), name.rsplit(".", 1)[-1]


def colour(code, lang):
    if lang in ("text", "sh", "out", ""):
        return html.escape(code, quote=False)
    out = []
    for tok, val in get_lexer_by_name(LABEL.get(lang, lang), stripnl=False, ensurenl=False).get_tokens(code):
        v = html.escape(val, quote=False)
        k = ("c" if tok in Token.Comment and tok not in Token.Comment.Preproc and tok not in Token.Comment.PreprocFile
             else "s" if tok in Token.Literal.String or tok in Token.Comment.PreprocFile
             else "k" if tok in Token.Keyword or tok in Token.Comment.Preproc else "")
        if k and v.strip():
            v = "\n".join('<span class="%s">%s</span>' % (k, p) if p else p for p in v.split("\n"))
        out.append(v)
    return "".join(out)


def pre(code, lang, file=""):
    if lang == "out":
        return '<pre class="out" tabindex="0" role="region" aria-label="What it prints">%s</pre>' % colour(code, lang)
    head = '<p class="codename">%s</p>' % html.escape(file) if file else ""
    return '%s<pre tabindex="0" role="region" aria-label="%s" data-copy%s>%s</pre>' % (
        head, html.escape("Code: " + (file or lang)), ' data-file="%s"' % file if file else "", colour(code, lang))


NAMES = {"py": "Python", "mjs": "JavaScript", "c": "C", "cpp": "C++", "cs": "C#", "gpc": "GPC"}
_n = [0]


def tabs(group, items):
    _n[0] += 1
    b, p = [], []
    for i, (label, body) in enumerate(items):
        key = "%s-%s" % (group, re.sub(r"\W+", "", label.lower().replace("++", "pp").replace("#", "sharp")))
        b.append('<button type="button" role="tab" id="tab-%s" aria-controls="panel-%s" aria-selected="%s" tabindex="%d">%s</button>'
                 % (key, key, "false" if i else "true", -1 if i else 0, html.escape(label)))
        p.append('<div class="tabpanel" role="tabpanel" id="panel-%s" aria-labelledby="tab-%s"%s>%s</div>'
                 % (key, key, " hidden" if i else "", body))
    return ('<div class="tabs" data-tabs><div class="tablist" role="tablist" aria-label="Language">%s</div>%s</div>'
            % ("".join(b), "".join(p)))


def pic(line):
    name, w, h, alt, cap = [x.strip() for x in line.split("|")]
    if not os.path.isfile(os.path.join(THEME, "assets", name)):
        return ""
    from PIL import Image
    w, h = Image.open(os.path.join(THEME, "assets", name)).size       # the file's own size
    return ('<figure class="zsdd-fig"><img src="{%% endraw %%}{{ \'%s\' | asset_url }}{%% raw %%}" width="%s" height="%s" '
            'alt="%s" loading="lazy"><figcaption>%s</figcaption></figure>' % (name, w, h, html.escape(alt), html.escape(cap)))


md = MarkdownIt("commonmark", {"html": True}).enable("table")


def inline(s):
    return md.renderInline(s)


def block(m):
    """@directives, one a line."""
    kind, rest = m.group(1), (m.group(2) or "").strip()
    if kind == "code":
        code, ext = sample(rest)
        return pre(code, ext, rest.split("#")[0])
    if kind == "tabs":
        group, *files = rest.split()
        items = []
        for f in files:
            code, ext = sample(f)
            items.append((NAMES[ext], pre(code, ext, f.split("#")[0])))
        return tabs(group, items)
    if kind == "flow":
        name, _, cap = rest.partition("|")
        d = re.sub(r"\n\s*", "", read("diagrams", name.strip() + ".html"))
        return '<figure class="zsdd-dia">%s<figcaption>%s</figcaption></figure>' % (d, inline(cap.strip()))
    if kind == "pic":
        return pic(rest)
    if kind in ("ok", "warn", "info"):
        return '<div class="callout %s"><p>%s</p></div>' % ("" if kind == "info" else kind, inline(rest))
    if kind == "released":           # @released text when out || text before
        a, b = [inline(x.strip()) for x in rest.split("||")]
        return "{%% endraw %%}{%% if settings.studio_released %%}<p>%s</p>{%% else %%}<p>%s</p>{%% endif %%}{%% raw %%}" % (a, b)
    raise SystemExit("unknown directive @" + kind)


def render(text):
    keep = []

    def hold(h):
        keep.append(h)
        return "\n\nZZBLOCK%dZZ\n\n" % (len(keep) - 1)

    def fence(m):
        return hold(pre(m.group(2).rstrip("\n"), m.group(1) or "text"))
    text = re.sub(r"^```(\w*)\n(.*?)^```$", fence, text, flags=re.S | re.M)
    text = re.sub(r"^@tabset (\S+)\n(.*?)^@end$",
                  lambda m: hold(tabs(m.group(1), [(t.split("\n", 1)[0].strip(), render(t.split("\n", 1)[1]))
                                                   for t in re.split(r"^@tab ", m.group(2), flags=re.M)[1:]])),
                  text, flags=re.S | re.M) if "@tabset" in text else text
    text = re.sub(r"^@(code|tabs|flow|pic|ok|warn|info|released)(?: (.*))?$", lambda m: hold(block(m)), text, flags=re.M)
    h = md.render(text)
    h = re.sub(r"<(h[23])>(.*?) \{#([\w-]+)\}</\1>", r'<\1 id="\3">\2</\1>', h)
    if re.search(r"^## (?!.*\{#[\w-]+\}$)", text, re.M):
        raise SystemExit("a ## title needs {#id}")
    h = h.replace("<table>", '<table class="tbl">')
    for i in range(len(keep) - 1, -1, -1):
        h = h.replace("<p>ZZBLOCK%dZZ</p>" % i, keep[i]).replace("ZZBLOCK%dZZ" % i, keep[i])
    h = re.sub(r'href="@([\w#-]+)"', lambda m: 'href="%s"' % url(m.group(1)), h)
    return h


def sidebar(cur):
    o = []
    for g, items in NAV:
        o.append("<li><b>%s</b><ul>" % g)
        for pid, name in items:
            o.append('<li><a href="%s"%s>%s</a></li>' % (url(pid), ' aria-current="page"' if pid == cur else "", html.escape(name)))
        if g == "More":
            o.append('<li><a href="%s">Trusted Developers</a></li>' % url("trusted"))
        o.append("</ul></li>")
    return ('<aside><details class="sidenav" open><summary>Developer pages</summary><nav aria-label="Developer pages">'
            '<ul class="top">%s</ul></nav></details></aside>' % "".join(o))


def page(pid):
    src = read("pages", pid + ".md")
    head, body = re.match(r"---\n(.*?)\n---\n(.*)", src, re.S).groups()
    meta = dict(ln.split(": ", 1) for ln in head.split("\n"))
    body = render(body)
    if pid == "home":
        out = '<div id="top">%s</div>' % body
    else:
        ids = [x[0] for x in ORDER]
        i = ids.index(pid)
        toc = re.findall(r'<h2 id="([\w-]+)">(.*?)</h2>', body)
        tochtml = ""
        if len(toc) > 3:
            tochtml = '<nav class="toc" aria-label="On this page"><b>On this page</b><ul>%s</ul></nav>' % "".join(
                '<li><a href="#%s">%s</a></li>' % (a, re.sub(r"<[^>]+>", "", b)) for a, b in toc)
        pn = '<nav class="prevnext" aria-label="Previous and next page">'
        pn += '<a class="pn prev" href="%s"><small>Previous</small>%s</a>' % (url(ORDER[i - 1][0]), html.escape(ORDER[i - 1][1]))
        if i + 1 < len(ORDER):
            pn += '<a class="pn next" href="%s"><small>Next</small>%s</a>' % (url(ORDER[i + 1][0]), html.escape(ORDER[i + 1][1]))
        pn += "</nav>"
        out = ('<div class="wrap wide doc">%s<div id="top" class="prose"><p class="crumb"><a href="/pages/developers">Developers</a></p>'
               '<h1>%s</h1><p class="lead">%s</p>%s%s%s</div></div>'
               % (sidebar(pid), html.escape(meta["title"]), inline(meta["lead"]), tochtml, body, pn))
    assert "endraw" not in re.sub(r"\{% endraw %\}.*?\{% raw %\}", "", out, flags=re.S)
    return "{% raw %}" + out + "{% endraw %}\n"


def section():
    whens = "\n".join("{%% when '%s' %%}{%% render 'zs-dd-%s' %%}" % (p, p) for p, _ in ORDER)
    schema = {"name": "Developer pages", "tag": "section", "class": "zsdd-section", "settings": [
        {"type": "select", "id": "doc", "label": "Page", "default": "home",
         "options": [{"value": p, "label": n} for p, n in ORDER]}]}
    return read("section.liquid").replace("@@WHENS@@", whens) + (
        "{% schema %}\n" + json.dumps(schema, indent=2) + "\n{% endschema %}\n")


def template(doc):
    return json.dumps({"sections": {"main": {"type": "zs-dev-docs", "settings": {"doc": doc}}}, "order": ["main"]}, indent=2) + "\n"


def main():
    files = {"sections/zs-dev-docs.liquid": section()}
    for pid, _ in ORDER:
        files["snippets/zs-dd-%s.liquid" % pid] = page(pid)
        files["templates/page.%s.json" % {"home": "developers", "tutorial": "developer-tutorial"}.get(pid, "dev-" + pid)] = template(pid)
    files["templates/page.dev-tutorial.json"] = template("tutorial")
    for old, new in OLD.items():
        files["templates/page.dev-%s.json" % old] = template(new)
    bad = 0
    for name, text in files.items():
        path = os.path.join(THEME, *name.split("/"))
        if "--check" in sys.argv:
            now = open(path, encoding="utf-8").read() if os.path.isfile(path) else ""
            if now != text:
                bad = 1
                print("out of date:", name)
        else:
            with open(path, "w", encoding="utf-8", newline="\n") as f:
                f.write(text)
    print("built" if "--check" not in sys.argv else ("BAD" if bad else "up to date"), len(files), "files")
    return bad


if __name__ == "__main__":
    sys.exit(main())
