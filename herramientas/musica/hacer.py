"""Fabrica los temas. Uso: python3 hacer.py [tribu o skin…]   ·   BANCO=ruta/FluidR3Mono_GM.sf3
Escribe public/musica/<tribu>.mp3 (el bucle con un trozo de sí mismo antes y después, para que ningún códec deje hueco) y src/musica-datos.js"""
import sys, subprocess, pathlib, json, re, time, multiprocessing as mp
import numpy as np, soundfile as sf
AQ = pathlib.Path(__file__).resolve().parent; RAIZ = AQ.parent.parent; OUT = RAIZ/'public/musica'; WAV = pathlib.Path('/home/claude/mus/wav'); MARGEN = .35
def todos():
    import principal, temas, variaciones, premium; return {**principal.T, **temas.T, **variaciones.T, **premium.T}
def uno(k):
    from motor import SR, lufs; T = todos()
    t0 = time.time(); t = T[k](); m, lim = t.mezcla(); WAV.mkdir(parents=True, exist_ok=True); OUT.mkdir(parents=True, exist_ok=True); sf.write(WAV/f'{k}.wav', m.T, SR)
    p = int(MARGEN*SR); e = np.concatenate([m[:, -p:], m, m[:, :p]], 1); sf.write(WAV/f'{k}_e.wav', e.T, SR, subtype='FLOAT')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', WAV/f'{k}_e.wav', '-c:a', 'libmp3lame', '-b:a', '96k', '-joint_stereo', '1', '-map_metadata', '-1', OUT/f'{k}.mp3'], check=True)
    return k, round(t.N/SR, 6), round(float(lufs(m)), 1), round(float(lim), 2), (OUT/f'{k}.mp3').stat().st_size, round(time.time()-t0, 1)
if __name__ == '__main__':
    T = todos()
    q = sys.argv[1:] or list(T); f = RAIZ/'src/musica-datos.js'; D = json.loads(re.search(r'\{.*\}', f.read_text())[0]) if f.exists() else {}
    with mp.Pool(2, maxtasksperchild=2) as p:
        for r in p.imap(uno, q): print(*r, flush=True); D[r[0]] = r[1]
    f.write_text('/* duración exacta de cada bucle, en segundos; lo escribe herramientas/musica/hacer.py */\nglobalThis.TRI_MUS_L = '+json.dumps({k: D[k] for k in T if k in D})+';\n')
