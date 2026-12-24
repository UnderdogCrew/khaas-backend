"""Makes ../khaas-demo: the same site as plain files, with a pretend payment and no server."""
import base64, json, re, shutil
from pathlib import Path
here = Path(__file__).parent; out = here.parent / "khaas-demo"
shutil.rmtree(out, ignore_errors=True); shutil.copytree(here / "static", out)
(out / "live.js").unlink()
for f in (out / "img").glob("og-*"): f.unlink()
# Fonts go inside the stylesheet, so they also load where the demo is hosted in a sandboxed frame.
css = (out / 'fonts.css').read_text()
embed = lambda m: 'url(data:font/woff2;base64,' + base64.b64encode((out / m[1]).read_bytes()).decode() + ')'
(out / 'fonts.css').write_text(re.sub(r'url\((fonts/[^)]+)\)', embed, css))
shutil.rmtree(out / 'fonts')
def expand(html):
    return re.sub(r'\{%\s*include\s+"([^"]+)"\s*%\}', lambda m: expand((here / "templates" / m[1]).read_text()), html)
h = expand((here / "templates/home.html").read_text())
cfg = {"demo": True, "static": "", "site": "Khaas", "price": 24900, "sampleUrl": "https://your-site.example/p/sample-link"}
h = re.sub(r'<meta property="og:.*\n', "", h).replace("{% load static %}", "").replace("{{ SITE_NAME }}", "Khaas")
h = re.sub(r"\{% static '([^']+)' %\}", r"\1", h)
h = h.replace('{{ config|json_script:"cfg" }}', f'<script id="cfg" type="application/json">{json.dumps(cfg)}</script>')
h = re.sub(r"\{%.*?%\}", "", h)
h = h.replace("{{ SITE_NAME }}", "Khaas")
h = h.replace("<title>Khaas</title>", '<title>Khaas gift page maker</title>\n<meta name="claude:search" content="A demo shop for personal gift pages. Pick one of twenty animated designs (garden, night sky, cake, balloons, kites, train journey, mixtape, newspaper and more), fill in names, a photo, a date and messages, watch a live phone preview, and go through a pretend payment to a share link. Bright rani pink and marigold. Like an online greeting card maker.">')
assert "{%" not in h and "{{" not in h
(out / "index.html").write_text(h)
