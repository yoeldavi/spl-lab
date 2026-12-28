"""Bundle src/ into a single self-contained index.html at the repo root.
Usage:  npm install  &&  python3 scripts/build.py   (or: npm run build)"""
import os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
esbuild = os.path.join(ROOT, "node_modules", ".bin", "esbuild")
r = subprocess.run([esbuild, "src/app.jsx", "--bundle", "--minify", "--format=iife", "--jsx=automatic",
                    '--define:process.env.NODE_ENV="production"', "--outfile=build/app.js", "--log-level=warning"],
                   cwd=ROOT, capture_output=True, text=True)
sys.stdout.write(r.stdout + r.stderr)
if r.returncode: sys.exit(r.returncode)
css = "".join(open(os.path.join(ROOT, "src", "styles", f), encoding="utf-8").read() + "\n" for f in ("base.css", "app.css", "hl.css"))
js = open(os.path.join(ROOT, "build", "app.js"), encoding="utf-8").read().replace("</script", "<\\/script")
html = f"""<!DOCTYPE html>
<html lang="he" dir="rtl" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>תכנות מערכות · מעבדת הקורס</title>
<meta name="claude:search" content="אתר לימוד אינטראקטיבי לקורס תכנות מערכות (SPL): תשע הרצאות עם הסברים בעברית, תרגול עם קוד מוסבר שורה אחר שורה, ושאלות אמריקאיות ושאלות ממבחני עבר עם פתרונות.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet">
<style>{css}</style>
</head>
<body>
<div id="root"></div>
<noscript>האתר דורש JavaScript.</noscript>
<script>{js}</script>
<script src="moodle-files.js" defer></script>
<script type="module" src="/study-tracker/cloud-sync.js"></script>
</body>
</html>"""
open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8").write(html)
print("index.html written:", len(html), "bytes")
