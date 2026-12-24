# 音楽と効果音をnumpyだけで合成する(48kHz stereo)。 python3 score.py out.wav
import numpy as np, sys
from scipy.signal import fftconvolve, butter, sosfilt
from scipy.io import wavfile
SR=48000; D=114.0; N=int(SR*D); rng=np.random.default_rng(1998)
dry=np.zeros((N,2)); wet=np.zeros((N,2))
hz=lambda m:440*2**((m-69)/12)
NM={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def m(s):
    k=NM[s[0]]; i=1
    while s[i] in '#b': k+=1 if s[i]=='#' else -1; i+=1
    return k+12*(int(s[i:])+1)
def add(x,t,g=1,pan=0,send=.4):
    i=int(t*SR)
    if i>=N: return
    if x.ndim==1:
        a=(pan+1)*np.pi/4; x=np.stack([x*np.cos(a),x*np.sin(a)],1)*1.2
    if i<0: x=x[-i:]; i=0
    x=x[:N-i]; dry[i:i+len(x)]+=x*g; wet[i:i+len(x)]+=x*g*send
def filt(x,f,kind,o=2): return sosfilt(butter(o,f,kind,fs=SR,output='sos'),x,axis=0)
def ss(t,a,b): x=np.clip((t-a)/(b-a),0,1); return x*x*(3-2*x)
def piano(n,t,v=.5,pan=None,send=.55):
    f=hz(n); L=min(7,2.2+500/f); tt=np.arange(int(L*SR))/SR; x=np.zeros_like(tt)
    for k in range(1,13):
        fk=f*k*np.sqrt(1+.00035*k*k)
        if fk>13000: break
        a=k**-1.25*np.exp(-(k-1)*(.42-.3*v))*(1 if k!=7 else .3)
        for dt in(-.35,.4): x+=.5*a*np.sin(2*np.pi*(fk+dt*.35)*tt+rng.uniform(0,6))*(.7*np.exp(-tt*(.9+.32*k)*(f/260)**.35)+.3*np.exp(-tt*.45*(f/260)**.3))
    ham=filt(rng.normal(size=int(.06*SR)),[180,1400],'band')*np.exp(-np.arange(int(.06*SR))/SR*90); x[:len(ham)]+=ham*.10
    x*=np.minimum(1,tt/.005)*ss(L-tt,0,.5); add(x,t,.17*v,(n-62)/40 if pan is None else pan,send)
def strings(n,t,L,g=.1,bright=1,att=1.6,rel=1.8):
    tt=np.arange(int((L+rel)*SR))/SR; f=hz(n); out=np.zeros((len(tt),2))
    for j in range(6):
        vib=.0028*np.sin(2*np.pi*(4.9+.25*j)*tt+j*2)*ss(tt,.4,2); ph=2*np.pi*np.cumsum(f*(1+rng.uniform(-.0035,.0035)+vib))/SR+rng.uniform(0,6)
        x=np.zeros_like(tt)
        for k in range(1,17):
            if f*k>9000: break
            x+=np.sin(k*ph)/k*np.exp(-max(0,f*k-900*bright)/(1500*bright))
        p=(j-2.5)/3.2; a=(p+1)*np.pi/4; out+=np.stack([x*np.cos(a),x*np.sin(a)],1)
    e=ss(tt,0,att)*ss(L+rel-tt,0,rel)*(1+.06*np.sin(tt*1.7)); add(out*e[:,None]*g*.16,t,1,0,.5)
def noise(L): return rng.normal(size=(int(L*SR),2))
def boom(t,g=1,f0=62):
    tt=np.arange(int(4*SR))/SR; x=np.sin(2*np.pi*np.cumsum(30+f0*np.exp(-tt*9))/SR)*np.exp(-tt*1.5); x=np.tanh(x*1.8); n=filt(noise(4),160,'low')*np.exp(-tt*3)[:,None]*1.4
    add(x[:,None]*.5+n,t,g*.55,0,.5)
def riser(t,L,g=.1,lo=300,hi=6000):
    n=noise(L); tt=np.arange(len(n))/SR/L; out=np.zeros_like(n); B=8
    for b in range(B):
        c=lo*(hi/lo)**((b+.5)/B); out+=filt(n,[c*.75,min(c*1.35,20000)],'band')*np.exp(-((tt-(b+.5)/B)*3.2)**2)[:,None]
    add(out*(tt**2.2)[:,None]*np.minimum(1,(1-tt)*60)[:,None],t,g*2,0,.5)
def bed(t0,t1,band,g,fin=1.5,fout=1.5,lfo=.13,depth=.5,send=.15):
    L=t1-t0; tt=np.arange(int(L*SR))/SR; n=filt(noise(L),band,'band'); e=ss(tt,0,fin)*ss(L-tt,0,fout)
    l=1-depth+depth*(.5+.5*np.sin(2*np.pi*lfo*tt+1)*np.cos(2*np.pi*lfo*.37*tt)); n*=(e*l)[:,None]; add(n[:int(L*SR)],t0,g,0,send)
def chord(names,t,L,g=.1,**k):
    for s in names.split(): strings(m(s),t,L,g,**k)

# --- 効果音 ---
bed(0,10.5,[40,220],.10); 
for i in range(9): # 打鍵 1.54秒から0.24秒毎
    x=noise(.05)[:,0]*np.exp(-np.arange(int(.05*SR))/SR*140); add(filt(x,[900,5200],'band'),1.54+.24*i+rng.uniform(-.015,.015),.16*rng.uniform(.7,1.1),-.1,.25)
bed(10,22.5,[250,900],.10,lfo=.21,depth=.75); bed(10,22.5,[1500,4200],.018,lfo=.17,depth=.8)
bed(22,34.5,[90,700],.16,lfo=.16,depth=.7); bed(22,34.5,[1500,6000],.022,lfo=.16,depth=.85)
bed(34,46,[90,600],.10,lfo=.14,depth=.7)
bed(46.5,55.8,[35,170],.55,fin=4.5,fout=3.5,lfo=.4,depth=.3,send=.4); bed(48.5,54,[400,2600],.05,fin=2.4,fout=2.5,lfo=2.7,depth=.6,send=.5)
bed(56,68.4,[90,800],.15,lfo=.13,depth=.8); bed(56,68.4,[1200,5000],.02,lfo=.13,depth=.9)
bed(68,78.4,[70,420],.18,lfo=.3,depth=.4,fin=.8,fout=.4); bed(79,88.4,[300,1100],.035,lfo=.2,depth=.7)
bed(88,104.5,[250,1200],.085,lfo=.15,depth=.7,fin=3)
for i in range(5): # 無人の信号音
    tt=np.arange(int(.10*SR))/SR; add(np.sin(2*np.pi*1950*tt)*np.sin(np.pi*tt/.1)**.5,80+2*i-.5,.018,.25,.9)
# --- 音楽 --- (主題 A D E F# / F)
for t,n in[(4.4,'D4'),(6.2,'A3'),(7.5,'D4'),(8.3,'E4'),(9.1,'F4')]: piano(m(n),t,.42)
chord('D2 A2',7.4,3,.10,att=2)
# snow: Dm9 Bbmaj7 F C  3秒ずつ
for i,(ch,ar) in enumerate([('D2 A2 F3','D3 A3 E4 F4 A4 E4'),('Bb1 F2 D3','Bb2 F3 D4 F4 A4 D4'),('F2 C3 A3','F3 C4 G4 A4 C5 G4'),('C2 G2 E3','C3 G3 D4 E4 G4 D4')]):
    t=10+3*i; chord(ch,t,3,.085,att=1.2,bright=.6)
    for j,n in enumerate(ar.split()): piano(m(n),t+.5*j+rng.uniform(-.012,.012),.34+.1*(j==0)+.03*i)
piano(m('A5'),15.6,.5); piano(m('E6'),15.62,.3)
# bridge/題名: D major
riser(26.8,2.2,.05)
for i,(ch,ar) in enumerate([('G1 D2 B2 F#3','G2 D3 A3 B3 D4 F#4'),('A1 E2 C#3 E3','A2 E3 B3 C#4 E4 A4'),('D2 A2 F#3 A3 D4','D3 A3 E4 F#4 A4 D5'),('G1 D2 B2 D4 F#4','G2 D3 B3 D4 F#4 A4')]):
    t=[22,25.5,29,31.6][i]; L=[3.5,3.5,2.6,2.6][i]; chord(ch,t,L,[.09,.11,.15,.13][i],att=1,bright=1 if i>1 else .8)
    for j,n in enumerate(ar.split()): piano(m(n),t+L/6*j,.42+.07*i)
boom(29,.75); [piano(m(n),29,.8) for n in('D2','D3','A4','D5','F#5')]
# 日食: 減衰する持続音 -> 皆既で静寂とコーラス
chord('E2 B2 C3',34,4.6,.10,att=2.5,bright=.6); chord('F#4 G4',35.2,3.4,.035,att=2.5); riser(35.6,3.5,.09); boom(39.1,1.0,50)
chord('C2 G2 E3 B3 D4',39.2,3.6,.12,att=.6); chord('A1 E2 C3 G3 B3 E4',42.6,3,.14,att=1); chord('B4 E5',39.4,6,.035,att=2.5)
for t,n in[(39.4,'B4'),(40.4,'E5'),(41.4,'D5'),(42.4,'G4'),(43.2,'B4'),(44.0,'E5'),(44.8,'F#5')]: piano(m(n),t,.45)
riser(43.8,2.2,.13); boom(46,.7)
# はやぶさ: 上昇
for i,ch in enumerate(['E2 B2 G3 B3','C2 G2 E3 C4','G1 D2 B2 D4 G4','D2 A2 F#3 A3 D4']):
    t=[46.4,48.6,50.8,53.2][i]; L=[2.2,2.2,2.4,2.4][i]; chord(ch,t,L,.10+.022*i,att=.7,bright=.8+.25*i)
    nt=ch.split()
    for j in range(8): piano(m(nt[j%len(nt)])+12*(1+(j//len(nt))%2),t+L/8*j,.30+.07*i if t+L/8*j<54.6 else .2)
boom(50.9,1.1); piano(m('B5'),51,.6); piano(m('G5'),52,.55); piano(m('A5'),53.2,.55); piano(m('F#5'),54.4,.4)
# 海: ほとんど無音のピアノ -> 灯
for t,n,v in[(57.0,'D3',.32),(57.0,'A3',.28),(58.2,'F4',.38),(59.6,'E4',.34),(61.0,'D4',.34),(62.2,'A3',.3)]: piano(m(n),t,v,send=.9)
chord('D2 A2',56.5,5,.06,att=2.5,bright=.5); chord('Bb1 F2 D3 A3',61.4,2.4,.09,att=1.6,bright=.6); chord('F2 C3 A3 C4 F4',63.8,2.1,.12,att=1); chord('C2 G2 E3 G3 E4',65.9,2,.13,att=.9)
for j,n in enumerate('Bb3 D4 F4 A4 C5 F5 A5 G5 E5 G5'.split()): piano(m(n),62.8+.5*j,.4)
# 都市: 16分の脈動
riser(66.6,1.4,.06); boom(68,.7)
for i,(b,ar) in enumerate([('D2','D4 A4 E5 A4'),('Bb1','D4 F4 C5 F4'),('F2','C4 A4 E5 A4'),('C2','E4 G4 D5 G4')]):
    t=68+2.5*i; strings(m(b),t,2.4,.17,.9,.15,.4); strings(m(b)+7,t,2.4,.11,.9,.4,.5); chord(' '.join(ar.split()[:3]),t,2.4,.055,att=.8)
    for j in range(10):
        piano(m(ar.split()[j%4]),t+.25*j,.36+.12*(j%4==0),pan=.5*(-1)**j)
        tt=np.arange(int(.22*SR))/SR; add(np.sin(2*np.pi*np.cumsum(45+70*np.exp(-tt*45))/SR)*np.exp(-tt*16),t+.25*j,.16 if j%2==0 else .07,0,.1)
# 2020: 音が引く
for t,n in[(78.6,'D4'),(80.2,'E4'),(81.8,'A3'),(83.6,'F4'),(85.2,'E4')]: piano(m(n),t,.36,send=1.1)
strings(m('A4'),80,7.5,.03,.6,3,1.5); strings(m('D2'),84,4,.07,.5,3,1)
# 日の出: 主題全奏
riser(91.4,2.6,.08)
P=[('G1 D2 B2 F#3','G2 D3 B3 D4 F#4 A4'),('A1 E2 C#3 A3','A2 E3 A3 C#4 E4 A4'),('D2 A2 F#3 D4 A4','D3 A3 D4 F#4 A4 D5'),('B1 F#2 D3 B3 F#4','B2 F#3 B3 D4 F#4 B4'),('G1 D2 B2 D4 B4','G2 D3 B3 D4 G4 B4'),('A1 E2 C#3 E4 A4 C#5','A2 E3 C#4 E4 A4 C#5')]
TT=[88,91,94,96.6,99.2,101.8,104.4]
for i,(ch,ar) in enumerate(P):
    t=TT[i]; L=TT[i+1]-t; chord(ch,t,L,[.07,.09,.13,.135,.15,.15][i],att=.9,bright=.7+.12*i)
    for j,n in enumerate(ar.split()): piano(m(n),t+L/6*j,.36+.05*i)
    if i>=2: strings(m(ch.split()[0]),t,L,.12,.8,.4,.8)
for t,n in[(94,'A4'),(94.9,'D5'),(95.8,'E5'),(96.6,'F#5'),(98.3,'D5'),(99.2,'B4'),(100.1,'D5'),(101,'G5'),(101.8,'E5')]: piano(m(n),t,.8); strings(m(n),t,1.3,.09,1.1,.25,.8)
boom(94,.9); riser(101.8,2.2,.09); boom(104,.6)
# 終: 未解決のまま残す(続く)
chord('D2 A2 E3 F#3',104.4,5.4,.08,att=1,rel=3)
for t,n,v in[(104.6,'D3',.4),(104.6,'A3',.4),(106.2,'A4',.42),(107.2,'D5',.42),(108.2,'E5',.42),(110.2,'A4',.3)]: piano(m(n),t,v,send=.9)
# --- 残響・マスター ---
L=int(4.2*SR); tt=np.arange(L)/SR; ir=rng.normal(size=(L,2))
ir=.55*filt(ir,2200,'low')*np.exp(-tt*1.45)[:,None]+.45*filt(ir,[300,7000],'band')*np.exp(-tt*2.9)[:,None]; ir[:int(.018*SR)]=0; ir/=np.sqrt((ir**2).sum(0))
w=np.stack([fftconvolve(wet[:,c],ir[:,c])[:N] for c in(0,1)],1)
x=dry+.85*filt(w,110,'high'); x=filt(x,26,'high'); 
env=np.sqrt(filt((x**2).mean(1),2.5,'low',1).clip(1e-9)); x*=(1/np.maximum(1,(env/.10))**.35)[:,None]
x/=np.percentile(np.abs(x),99.97); x=np.tanh(x*1.05)*.88; t=np.arange(N)/SR; x*=(ss(t,0,.3)*ss(D-t,0,2.2))[:,None]
wavfile.write(sys.argv[1],SR,(x*32767).astype(np.int16)); 
print('sec-rms',[round(float(20*np.log10(np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())+1e-9)),1) for a,b in[(0,10),(10,22),(22,34),(34,46),(46,56),(56,68),(68,78),(78,88),(88,104),(104,114)]])
