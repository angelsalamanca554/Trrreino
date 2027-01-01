"""Junta src/ en public/index.html (un solo fichero). Uso: python3 build.py"""
import hashlib, pathlib, re
b = pathlib.Path(__file__).parent
h = (b / 'src/index.html').read_text()
h = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>' + (b / 'src' / m[1]).read_text().replace('</script', '<\\/script') + '</script>', h)
h = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: '<style>' + (b / 'src' / m[1]).read_text() + '</style>', h)
cab = (b / 'src/cabecera-web.html').read_text()
v = hashlib.sha1((h + cab).encode()).hexdigest()[:7]  # la versión sale del contenido: el juego la compara con version.txt para saber si hay una nueva
(b / 'public/index.html').write_text(h.replace('<style>', cab.replace('%VERSION%', v) + '<style>', 1))
(b / 'public/version.txt').write_text(v + '\n')
print('public/index.html', len(h), 'versión', v)
