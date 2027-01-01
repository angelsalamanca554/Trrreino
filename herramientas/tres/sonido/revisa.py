from canciones import *
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
fig,ax=plt.subplots(9,2,figsize=(20,26))
for i,k in enumerate(C):
    t=C[k](); nom,N,o=t.voz['n'][0]; mal=[]
    for x,d,m,v in N:
        r,p,b=t.en(x)
        c=[(m-q)%12 for q in p]
        fu=(x%2==0)
        if fu and d>=1 and (1 in c or 11 in c) and 0 not in c: mal.append((round(x/t.n,2),m,t.ac[int((x%t.U)//(t.n/t.por))]))
    a,_=sf.read(f'/tmp/c_{k}.wav'); pk=abs(a).max(); p,n=PASO[k]
    e=np.sqrt(signal.fftconvolve((a**2).mean(1),np.ones(2205)/2205,'same').clip(1e-12)); db=20*np.log10(e)
    on=np.diff(np.log(e[::441]+1e-3)); tops=sorted(np.argsort(-on)[:6]*.01)
    print(f"{k:10} pico {pk:.2f} LUFS {lufs(a.T):.1f} S={2*p:.2f} fin={n*p:.2f} ataques {[round(float(q),2) for q in tops]} choques {mal}  dB ini/medio/fin/cola {db[int(.1*SR)]:.0f} {db[int(n*p*.6*SR)]:.0f} {db[int((n*p+.15)*SR)]:.0f} {db[int((n*p+1.6)*SR)]:.0f} {db[-4000]:.0f}")
    x=ax[i%9][i//9]; x.specgram(a.mean(1),NFFT=2048,Fs=SR,noverlap=1536,vmin=-130,vmax=-45); x.set_yscale('log'); x.set_ylim(60,12000); x.set_title(k)
    for j in range(n+1): x.axvline(j*p,color='w' if j not in(2,n) else 'r',lw=.6)
plt.tight_layout(); plt.savefig('/tmp/esp.png',dpi=60)
