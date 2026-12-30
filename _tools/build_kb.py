"""Build /ovel-kb.json: plain-text chunks of Ovelani's guides and key pages, so Ovel can answer from them.
Run from the repo root after adding or changing a guide:  python3 _tools/build_kb.py
"""
import json, re, glob, os
from bs4 import BeautifulSoup

PAGES = sorted(set(
    glob.glob("guides/*.html") + glob.glob("glossary/*.html") + glob.glob("es/guias/*.html") + glob.glob("ai-for-*.html") + glob.glob("reports/*.html") + glob.glob("before-after*.html") + glob.glob("es/antes-y-despues*.html")
    + ["start-here.html", "consultant-toolkit.html", "consultants.html", "ovel-for-consultants.html", "es/ovel-para-consultores.html", "ovel-code-for-startups.html", "es/ovel-code-para-startups.html", "whats-new.html", "es/novedades.html", "ai-policy-template.html", 
       "industries.html", "ask-ovel.html", "ai-readiness.html", "about.html", "founder.html", "es/fundador.html", "ai-for-small-business.html", "es/ia-para-pequenas-empresas.html", "case-study-cuccio.html", "es/caso-cuccio.html", "ovel-operator.html", "es/ovel-operador.html", "hire-or-ovel.html", "es/contratar-u-ovel.html", "ai-starter-package.html", "es/paquete-inicial-ia.html", "trust.html", "es/confianza.html", "workshop.html", "es/taller-ia.html", "partners.html", "sample-plan.html", "examples.html", "picks.html", "ai-news.html", "es/noticias-ia.html", "challenge.html"]
))
SKIP = {"guides/index.html", "es/guias/index.html", "reports/index.html"}
CHUNK = 1800

def clean(t):
    return re.sub(r"\s+", " ", t).strip()

out = []
for p in PAGES:
    if p in SKIP or not os.path.exists(p):
        continue
    soup = BeautifulSoup(open(p, encoding="utf-8").read(), "html.parser")
    title = clean((soup.title.string if soup.title else p).split("|")[0])
    for bad in soup(["script", "style", "nav", "header", "footer", "form", "svg", "noscript"]):
        bad.decompose()
    main = soup.find("main") or soup.body or soup
    # Walk headings + paragraphs/list items so each chunk keeps its section heading.
    parts, cur = [], ""
    for el in main.find_all(["h1", "h2", "h3", "p", "li", "td"]):
        if el.find_parent(["li", "td"]) and el.name in ("p",):
            continue
        txt = clean(el.get_text(" "))
        if not txt:
            continue
        if el.name in ("h1", "h2", "h3"):
            txt = "## " + txt
            if len(cur) > CHUNK * 0.5:
                parts.append(cur); cur = ""
        if len(cur) + len(txt) > CHUNK and cur:
            parts.append(cur); cur = ""
        cur += txt + "\n"
    if cur.strip():
        parts.append(cur)
    url = "/" + p.replace("index.html", "")
    lang = "es" if p.startswith("es/") else "en"
    for i, c in enumerate(parts):
        out.append({"u": url, "t": title, "l": lang, "x": c.strip()})

with open("ovel-kb.json", "w", encoding="utf-8") as f:
    json.dump({"built": __import__("datetime").date.today().isoformat(), "chunks": out}, f, ensure_ascii=False, separators=(",", ":"))
print(len(out), "chunks from", len({c["u"] for c in out}), "pages,", os.path.getsize("ovel-kb.json") // 1024, "KB")
