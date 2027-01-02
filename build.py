"""Junta src/ en public/index.html (un solo fichero). Uso: python3 build.py"""
import base64, hashlib, pathlib, re
b = pathlib.Path(__file__).parent
h = (b / 'src/index.html').read_text()


def tropas(s):
    """Las láminas de las tropas salen a public/tropas/, con su huella en la dirección: el móvil las guarda y no las vuelve a pedir hasta que cambian"""
    d = b / 'public/tropas'; d.mkdir(exist_ok=True); hay = set()
    def fuera(m):
        x = base64.b64decode(m[2]); n = f'{m[1]}.{hashlib.sha1(x).hexdigest()[:8]}.webp'; hay.add(n); f = d / n
        if not f.exists(): f.write_bytes(x)
        return m[0].replace('data:image/webp;base64,' + m[2], 'tropas/' + n)
    s = re.sub(r'(\w+):\{m:\{[^}]*\},s:"data:image/webp;base64,([^"]+)"', fuera, s)
    for f in d.iterdir():
        if f.name not in hay: f.unlink()
    return s


lee = lambda n: tropas((b / 'src' / n).read_text()) if n == 'tropas.js' else (b / 'src' / n).read_text()
h = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>' + lee(m[1]).replace('</script', '<\\/script') + '</script>', h)
h = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: '<style>' + (b / 'src' / m[1]).read_text() + '</style>', h)
cab = (b / 'src/cabecera-web.html').read_text()
v = hashlib.sha1((h + cab).encode()).hexdigest()[:7]  # la versión sale del contenido: el juego la compara con version.txt para saber si hay una nueva
(b / 'public/index.html').write_text(h.replace('<style>', cab.replace('%VERSION%', v) + '<style>', 1))
(b / 'public/version.txt').write_text(v + '\n')
# la huella de cada dibujo y cada sonido, para que el móvil los guarde y solo baje los que cambian
H = {'/' + str(f.relative_to(b / 'public')): hashlib.sha1(f.read_bytes()).hexdigest()[:6] for f in sorted((b / 'public').rglob('*')) if f.suffix in ('.webp', '.mp3', '.png')}
(b / 'public/sw.js').write_text((b / 'src/sw.js').read_text().replace('/*HUELLAS*/', ','.join(f"'{k}':'{x}'" for k, x in H.items())))
print('public/index.html', len(h), 'versión', v)
