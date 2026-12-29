# Monta index.html y sw.js a partir de src/. Uso: python3 src/build.py
import hashlib, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
rd = lambda f: (R / 'src' / f).read_text(encoding='utf-8')
data = '\n'.join(l for l in rd('data.js').splitlines() if not l.startswith('if (typeof module'))
js = '\n'.join([data, rd('anim.js'), rd('sheet.js'), rd('core.js'), rd('timer.js'), rd('ui.js'), 'boot();'])
html = f'''<!DOCTYPE html>
<html lang="es" data-theme="lima" data-mode="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="Push On Through">
<meta name="theme-color" content="#eef6c8">
<meta name="robots" content="noindex">
<title>Push On Through</title>
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<link rel="icon" href="icons/icon-192.png">
<link rel="preload" href="fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<style>
{rd('style.css')}
</style>
</head>
<body>
<div id="app"></div><div id="sheet"></div><div id="toast" role="status" aria-live="polite"></div>
<script>
{js}
</script>
</body>
</html>
'''
v = hashlib.sha1(html.encode()).hexdigest()[:10]
html = html.replace('__V__', v[:6])
(R / 'index.html').write_text(html, encoding='utf-8')
(R / 'sw.js').write_text(rd('sw.js').replace('__V__', v), encoding='utf-8')
print('index.html', len(html) // 1024, 'KB', v)
