"""Mete en src/tropas.js las láminas que gen.py deja en hojas/ (las tribus que no estén ahí se quedan como están)."""
import json, base64, re, pathlib
A = pathlib.Path(__file__).parent; R = A.parent.parent; H = pathlib.Path('hojas'); f = R / 'src/tropas.js'; s = f.read_text()
M = json.loads((H / 'meta.json').read_text()); L = dict(re.findall(r'^([a-z]+):(\{m:.*?"\})', s, flags=re.M))
for t, m in M.items(): L[t] = '{m:' + json.dumps({q[0]: q[1:] for q in m}, separators=(',', ':')) + ',s:"data:image/webp;base64,' + base64.b64encode((H / f'{t}.webp').read_bytes()).decode() + '"}'
E = (H / 'edificios.json').read_text()
f.write_text('/* Tropas talladas: una lámina por tribu. Cada tropa es [x, y, ancho, alto, pie x, pie y]. Generado por tropas.py */\nwindow.TRI_TROPAS={\n' + ',\n'.join(t + ':' + v for t, v in L.items()) + '};\nwindow.TRI_EDIF=' + json.dumps(json.loads(E), separators=(',', ':')) + ';\n'); print(list(L), len(f.read_text()))
