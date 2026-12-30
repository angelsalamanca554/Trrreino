# junta las láminas de tropas en trirreino/tropas.js
import json,base64
r='/home/claude/tal/hojas/';M=json.load(open(r+'meta.json'))
o='/* Tropas talladas: una lámina por tribu. Cada tropa es [x, y, ancho, alto, pie x, pie y]. Generado por tropas.py */\nwindow.TRI_TROPAS={\n'
o+=',\n'.join(t+':{m:'+json.dumps({m[0]:m[1:] for m in L},separators=(',',':'))+',s:"data:image/webp;base64,'+base64.b64encode(open(r+t+'.webp','rb').read()).decode()+'"}' for t,L in M.items())+'};\n'
open('/home/claude/trirreino/tropas.js','w').write(o);print(len(o))
