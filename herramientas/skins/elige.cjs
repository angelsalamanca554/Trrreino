/* Saca de premium/p6…p16 y monturas3-4 solo lo que usan las skins elegidas (ELEGIDAS) y lo deja en premium/elegidas.js, que es lo que viaja en el juego.
   Uso: node elige.cjs   (necesita acorn: NODE_PATH=/ruta/node_modules) */
const fs=require('fs'),A=require('acorn'),W=require('acorn-walk'),P=__dirname+'/premium/';
const ELEGIDAS='acorazados dragones verdugos solares tiempo filos estampida jade peste mamuts coraza espinas hormigas obsidiana arena apocalipsis dragoncristal salchichas peluches'.split(' '),SI=new Set(ELEGIDAS);
const src=['p6','p7','p8','p9','p10','p11','p12','p13','p14','p15','p16','monturas3','monturas4'].map(f=>fs.readFileSync(P+f+'.js','utf8')).join('\n');
const ast=A.parse(src,{ecmaVersion:2022,sourceType:'script'}),txt=n=>src.slice(n.start,n.end);
/* de qué skin habla una sentencia */
const de=s=>{const r=new Set();for(const m of s.matchAll(/\b(?:N_|SP_|X_|fiero_)\('(\w+)'/g))r.add(m[1]);for(const m of s.matchAll(/^\s*(?:TERR|PX|EDIF|EX)\.(\w+)/gm))r.add(m[1]);return r};
const S=ast.body.map(n=>{const t=txt(n),d=new Set(),u=new Set(),ids=de(t);if(n.type==='VariableDeclaration')n.declarations.forEach(x=>W.full(x.id,y=>y.type==='Identifier'||y.type==='Pattern'?0:0));
 const nom=p=>p.type==='Identifier'?[p.name]:p.type==='ArrayPattern'?p.elements.flatMap(q=>q?nom(q):[]):p.type==='ObjectPattern'?p.properties.flatMap(q=>nom(q.value)):p.type==='AssignmentPattern'?nom(p.left):[];
 if(n.type==='VariableDeclaration')n.declarations.forEach(x=>nom(x.id).forEach(y=>d.add(y)));if(n.type==='FunctionDeclaration')d.add(n.id.name);W.full(n,y=>{if(y.type==='Identifier')u.add(y.name)});return{n,t,d,u,ids}});
const va=new Set();const pon=s=>{if(va.has(s))return;va.add(s);for(const q of S)if(!va.has(q))for(const k of q.d)if(s.u.has(k)){pon(q);break}};
for(const s of S)if([...s.ids].some(k=>SI.has(k)))pon(s);
/* bucles que recorren listas de skins: fuera, lo que hacían (w) se pone aquí */
const out=S.filter(s=>va.has(s)).map(s=>{if(s.n.type!=='VariableDeclaration'||s.n.declarations.length<2)return s.t;const us=new Set();for(const q of va)if(q!==s)q.u.forEach(k=>us.add(k));
 let L=s.n.declarations.map(x=>({x,t:txt(x),d:x.id.type==='Identifier'?[x.id.name]:null,u:(()=>{const u=new Set();W.full(x.init||x,y=>{if(y.type==='Identifier')u.add(y.name)});return u})()})),si=new Set(L.filter(l=>!l.d||l.d.some(k=>us.has(k))));for(let c=1;c;){c=0;for(const l of L)if(!si.has(l)&&[...si].some(m=>l.d.some(k=>m.u.has(k)))){si.add(l);c=1}}L=L.filter(l=>si.has(l));return L.length?s.n.kind+' '+L.map(l=>l.t).join(',')+';':''});
const r="/* Lo escribe elige.cjs: las premium de la segunda vuelta que eligió Ángel, sin las descartadas */\n"+out.join('\n')+"\nfor(const k of "+JSON.stringify(ELEGIDAS)+")X_(k,{...(EX[k]||{}),w:1.34});\n";
fs.writeFileSync(P+'elegidas.js',r);console.log(src.length,'->',r.length,S.length,va.size);
