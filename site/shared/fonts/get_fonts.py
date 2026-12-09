"""Download the site's Google Fonts (woff2) into shared/fonts/ and write fonts.css with local paths.
Run: sampy -I get_fonts.py   (re-run safe; skips files already present)."""
import os, re, urllib.request, hashlib

HERE = os.path.dirname(os.path.abspath(__file__))
FAMILIES = [
    "Cairo:wght@400..900",
    "Tajawal:wght@400;500;700",
    "IBM+Plex+Sans+Arabic:wght@300;400;600",
    "Reem+Kufi:wght@500;700",
    "El+Messiri:wght@500;600;700",
    "Readex+Pro:wght@300;400;500",
    "Alexandria:wght@400..800",
    "Noto+Sans+Arabic:wght@400..700",
    "Amiri:ital,wght@0,400;0,700;1,400",
    "Caveat:wght@600",
]
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"

def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=60).read()

out, n_files, n_bytes = [], 0, 0
for fam in FAMILIES:
    css = get(f"https://fonts.googleapis.com/css2?family={fam}&display=swap").decode("utf-8")
    name = fam.split(":")[0].replace("+", "_")
    os.makedirs(os.path.join(HERE, name), exist_ok=True)
    def repl(m):
        global n_files, n_bytes
        url = m.group(1)
        fn = hashlib.sha1(url.encode()).hexdigest()[:12] + ".woff2"
        path = os.path.join(HERE, name, fn)
        if not os.path.exists(path):
            data = get(url)
            open(path, "wb").write(data)
        n_files += 1
        n_bytes += os.path.getsize(path)
        return f"url({name}/{fn})"
    css = re.sub(r"url\((https://fonts\.gstatic\.com/[^)]+)\)", repl, css)
    out.append(f"/* {fam} */\n{css}")
open(os.path.join(HERE, "fonts.css"), "w", encoding="utf-8").write("\n".join(out))
print(f"{len(FAMILIES)} families, {n_files} font files, {n_bytes/1e6:.1f} MB")
