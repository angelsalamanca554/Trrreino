"""Junta src/ en public/index.html (un solo fichero). Uso: python3 build.py"""
import pathlib, re
b = pathlib.Path(__file__).parent
h = (b / 'src/index.html').read_text()
h = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>' + (b / 'src' / m[1]).read_text().replace('</script', '<\\/script') + '</script>', h)
cab = (b / 'src/cabecera-web.html').read_text()
(b / 'public/index.html').write_text(h.replace('<style>', cab + '<style>', 1))
print('public/index.html', len(h))
