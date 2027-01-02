# Monta index.html, sw.js y avisos.js a partir de src/. Uso: python3 src/build.py
import hashlib, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
rd = lambda f: (R / 'src' / f).read_text(encoding='utf-8')
data = '\n'.join(l for l in rd('data.js').splitlines() if not l.startswith('if (typeof module'))
script = rd('apps-script.js').replace('\\', '\\\\').replace('`', '\\`').replace('${', '\\${')
js = '\n'.join([data, rd('versiones.js'), f'const APPS_SCRIPT = `{script}`;', rd('anim.js'), rd('sheet.js'), rd('core.js'), rd('timer.js'), rd('ui.js'), rd('lca.js'), rd('lib.js'), 'boot();'])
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
<div id="app"></div><div id="sheet"></div><div id="toast" role="status" aria-live="polite"></div><div id="edge" aria-hidden="true"></div>
<script>
{js}
</script>
</body>
</html>
'''
v = hashlib.sha1(html.encode()).hexdigest()[:10]
(R / 'index.html').write_text(html, encoding='utf-8')
(R / 'sw.js').write_text(rd('sw.js').replace('__V__', v), encoding='utf-8')
# Lo que descarga el Apps Script de la hoja privada para mandar los avisos
(R / 'avisos.js').write_text("// Generado por src/build.py. No lo edites aquí.\n(function () { 'use strict';\n" + '\n'.join([data, rd('mensajes.js'), rd('avisos.js')]) + '\nreturn { run, pulso };\n})()\n', encoding='utf-8')
print('index.html', len(html) // 1024, 'KB', v)
