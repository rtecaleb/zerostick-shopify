"""Builds the EXO Studio manual and tutorials (Liquid snippets) from the plain
text beside this file.  Run:  python docs/studio-pages/build.py

manual.txt     -> snippets/zs-studio-manual-pages.liquid, zs-studio-manual-nav.liquid
tutorials.txt  -> snippets/zs-studio-tutorial-pages.liquid, zs-studio-tutorial-nav.liquid

Text format
  === id | group | nav name | nav line | page title | what you get [| time | level]
  ## id | heading          a topic (manual) or a numbered step (tutorials)
  == check                 "Check it worked"
  ?? id | heading          one problem (C: likely cause, 1. steps, D: it worked when)
  - / 1.                   lists          : name :: meaning   a table row
  > tip    ~ careful       && small print
  !! id | alt text         a picture; it must be in snippets/zs-studio-pics.liquid. The alt text in
                           docs/studio-pictures.md wins, so it can be left out here.  !! id | | whole = no phone crop
  !# id                    the picture with numbered dots, and its words from docs/studio-pictures.md
  %TITAN                   the agreed compatibility sentence and footnote. Needed on every page with a
                           picture that names Titan (scripts, scripts-build, t-first-script-2, vision-adv...)
  @ fix--id | words        a link to the manual's problem list
  {{CODE:x}}               the script assets/zs-studio-x.gpc.txt with a Copy button
  **bold**  *italic*  \\* a real star, and <a href> links are allowed in text
"""
import html, os, re
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))

def inline(s):
    links = []
    def keep(m):
        links.append(m.group(0)); return "\x00%d\x00" % (len(links) - 1)
    s = re.sub(r'<a href="[^"]*">|</a>', keep, s)
    s = html.escape(s, quote=False).replace("\\*", "\x01")
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
    s = re.sub(r"\*([^*\s][^*]*)\*", r"<i>\1</i>", s)
    s = s.replace("\x01", "*")
    s = re.sub("\x00(\\d+)\x00", lambda m: links[int(m.group(1))], s)
    return s.replace("{{MANUAL}}", "{{ manual_url }}")

HAVE = {l.split(":")[0] for l in open(os.path.join(ROOT, "snippets", "zs-studio-pics.liquid"), encoding="utf8").read().split()}
TABLE = open(os.path.join(ROOT, "docs", "studio-pictures.md"), encoding="utf8").read()
ALT = {c[1].strip(): c[3].strip() for c in (l.split("|") for l in TABLE.split("\n") if l.startswith("| ")) if len(c) > 6}
DOTS = {m[0]: [re.sub(r"^\d+ ", "", x.strip()) for x in m[1].rstrip(".").split(";")] for m in re.findall(r"^\*\*([\w-]+)-dots\*\*: (.+)$", TABLE, re.M)}
ALT = {k: v.replace("a demo game picture", "an example game picture") for k, v in ALT.items()}
DOTS["vision-adv"][2] = "Open a CV script"
TITAN = ("Compatible with most GPC scripts written for the Titan Two\\*.", "\\*Based on our testing. Not affiliated with or endorsed by ConsoleTuner.")

def dots(i):
    return shot(i + "-dots | " + ALT[i] + ". Numbers 1 to %d are explained below" % len(DOTS[i])) + '<ol class="st-legend">%s</ol>' % "".join("<li>%s</li>" % inline(x) for x in DOTS[i])

def shot(arg, extra=""):
    i, alt, whole = [x.strip() for x in (arg + "||").split("|")[:3]]
    if whole == "whole": extra += ", whole: true"
    n = re.search("t-[a-z-]+-\\d+", extra); best = n.group(0) if n and n.group(0) in HAVE else i
    assert best in HAVE, "no picture: " + i
    alt = ALT.get(best) or alt
    return "{%% render 'zs-studio-shot', pics: pics, id: '%s', alt: '%s'%s %%}" % (i, html.escape(alt, quote=False).replace("'", "&#39;"), extra)

def body(lines, extra=""):
    out, i = [], 0
    def run(pred):
        nonlocal i
        got = []
        while i < len(lines) and pred(lines[i]):
            got.append(lines[i]); i += 1
        return got
    while i < len(lines):
        l = lines[i]
        if not l.strip(): i += 1; continue
        if l.startswith("- "):
            out.append("<ul>%s</ul>" % "".join("<li>%s</li>" % inline(x[2:]) for x in run(lambda x: x.startswith("- "))))
        elif re.match(r"\d+\. ", l):
            out.append("<ol>%s</ol>" % "".join("<li>%s</li>" % inline(re.sub(r"^\d+\. ", "", x)) for x in run(lambda x: re.match(r"\d+\. ", x))))
        elif l.startswith(": "):
            rows = [x[2:].split(" :: ", 1) for x in run(lambda x: x.startswith(": "))]
            out.append('<dl class="st-dl">%s</dl>' % "".join("<div><dt>%s</dt><dd>%s</dd></div>" % (inline(a), inline(b)) for a, b in rows))
        else:
            i += 1
            if l.startswith("!! "): out.append(shot(l[3:], extra))
            elif l.startswith("!# "): out.append(dots(l[3:].strip()))
            elif l == "%TITAN": out.append('<p>%s</p><p class="st-small">%s</p>' % tuple(map(inline, TITAN)))
            elif l.startswith("&&"): out.append('<p class="st-small">%s</p>' % inline(l[2:]))
            elif l.startswith("> "): out.append('<p class="m3-tip">%s</p>' % inline(l[2:]))
            elif l.startswith("~ "): out.append('<p class="m3-tip st-care"><b>Careful</b> %s</p>' % inline(l[2:]))
            elif l.startswith("@ "):
                a, w = [x.strip() for x in l[2:].split("|", 1)]
                out.append('<p><a class="st-help" href="{{ manual_url }}#%s">%s</a></p>' % (a, inline(w)))
            elif l.startswith("{{CODE:"):
                n = l[7:].split("}}")[0]
                code = open(os.path.join(ROOT, "assets", "zs-studio-%s.gpc.txt" % n), encoding="utf8").read().rstrip()
                out.append('<div class="st-code"><button type="button" class="st-copy" data-st-copy hidden>Copy</button>'
                           '<pre tabindex="0" aria-label="The script"><code>{% raw %}' + html.escape(code, quote=False) + "{% endraw %}</code></pre></div>")
            else: out.append("<p>%s</p>" % inline(l))
    return "\n      ".join(out)

def parse(name):
    pages = []
    for l in open(os.path.join(HERE, name), encoding="utf8").read().split("\n"):
        if l.startswith("=== "):
            f = [x.strip() for x in l[4:].split("|")]
            pages.append(dict(id=f[0], group=f[1], nav=f[2], line=f[3], title=f[4], get=f[5], extra=f[6:], blocks=[], pre=[]))
        elif l.startswith("## ") or l.startswith("?? "):
            a, b = [x.strip() for x in l[3:].split("|", 1)]
            pages[-1]["blocks"].append([l[:2], a, b, []])
        elif l.strip() == "== check": pages[-1]["blocks"].append(["ck", "check", "Check it worked", []])
        else: (pages[-1]["blocks"][-1][3] if pages[-1]["blocks"] else pages[-1]["pre"]).append(l)
    return pages

def fix(lines):
    c = [x[3:] for x in lines if x.startswith("C: ")]; d = [x[3:] for x in lines if x.startswith("D: ")]
    ol = [x for x in lines if x and not x[:3] in ("C: ", "D: ")]
    return "<dl><dt>Likely cause</dt><dd>%s</dd><dt>Try this</dt><dd>%s</dd><dt>It worked when</dt><dd>%s</dd></dl>" % (inline(c[0]), body(ol), inline(d[0]))

def page(p, tut):
    o = ['<article class="m3-page%s" id="%s" data-title="%s">' % (" st-tut" if tut else "", p["id"], html.escape(p["title"])),
         '  <header class="m3-head">', '    <p class="m3-crumb">%s</p>' % inline(p["group"]),
         '    <h1 class="m3-h1" tabindex="-1">%s</h1>' % inline(p["title"]), '    <p class="m3-get">%s</p>' % inline(p["get"])]
    if p["extra"]: o.append('    <p class="m3-meta">%s</p>' % "".join("<span>%s</span>" % inline(x) for x in p["extra"]))
    o.append("  </header>")
    if tut: o.append("  {%% render 'zs-studio-video', src: section.settings.video_%s, title: '%s' %%}" % (p["id"].replace("-", "_"), html.escape(p["title"]).replace("'", "&#39;")))
    kinds = [b[0] for b in p["blocks"]]
    if "??" in kinds:
        o.append('  <nav class="st-problems" aria-label="Problems">%s</nav>' % "".join('<a href="#%s--%s">%s</a>' % (p["id"], b[1], inline(b[2])) for b in p["blocks"]))
        o += ['  <section class="m3-fix" id="%s--%s"><h2>%s</h2>%s</section>' % (p["id"], b[1], inline(b[2]), fix(b[3])) for b in p["blocks"]]
    else:
        if not tut and len(p["blocks"]) > 2:
            o.append('  <nav class="st-on" aria-label="On this page"><b>On this page</b>%s</nav>' % "".join('<a href="#%s--%s">%s</a>' % (p["id"], b[1], inline(b[2])) for b in p["blocks"]))
        tag = "ol" if tut else "div"; it = "li" if tut else "section"
        steps = [b for b in p["blocks"] if b[0] == "##"]
        o.append('  <%s class="m3-steps%s">' % (tag, "" if tut else " st-topics"))
        for n, b in enumerate(steps, 1):
            ex = ", id2: 't-%s-%d'" % (p["id"], n) if tut else ""
            o.append('    <%s class="m3-step" id="%s--%s">\n      <h2>%s</h2>\n      %s\n    </%s>' % (it, p["id"], b[1], inline(b[2]), body(b[3], ex), it))
        o.append("  </%s>" % tag)
        for b in p["blocks"]:
            if b[0] == "ck": o.append('  <section class="m3-check" id="%s--check">\n      <h2>Check it worked</h2>\n      %s\n  </section>' % (p["id"], body(b[3])))
    return "\n".join(o + ["</article>"])

def groups(ps):
    g = []
    for p in ps:
        if not g or g[-1][0] != p["group"]: g.append((p["group"], []))
        g[-1][1].append(p)
    return g

def write(n, s, src):
    head = "{%%- comment -%%} Built from docs/studio-pages/%s by build.py: change the text there, not here. {%%- endcomment -%%}\n" % src
    open(os.path.join(ROOT, "snippets", n + ".liquid"), "w", encoding="utf8", newline="\n").write(head + s + "\n")

for src, stem, tut in (("manual.txt", "zs-studio-manual", False), ("tutorials.txt", "zs-studio-tutorial", True)):
    ps = parse(src); ids = [p["id"] for p in ps]; assert len(set(ids)) == len(ids)
    write(stem + "-pages", "\n\n".join(page(p, tut) for p in ps), src)
    nav, cards = [], []
    for g, items in groups(ps):
        nav.append("<p>%s</p><ul>%s</ul>" % (inline(g), "".join('<li><a href="#%s">%s</a></li>' % (p["id"], inline(p["nav"])) for p in items)))
        cards.append('<h2 class="m3-h2">%s</h2>\n<ul class="m3-tasks">%s</ul>' % (inline(g), "".join('<li><a href="#%s"><b>%s</b><span>%s</span>%s</a></li>' % (
            p["id"], inline(p["nav"]), inline(p["line"]), ('<em class="st-tag">%s</em>' % " &middot; ".join(p["extra"])) if p["extra"] else "") for p in items)))
    write(stem + "-nav", "{%- if as == 'cards' -%}\n" + "\n".join(cards) + "\n{%- else -%}\n" + "\n".join(nav) + "\n{%- endif -%}", src)
    print(src, len(ps), "pages", sum(len(p["blocks"]) for p in ps), "topics")
