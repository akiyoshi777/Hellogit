# 音楽と効果音をnumpyだけで合成する(48kHz stereo)。 python3 score.py out.wav
import numpy as np, sys
from scipy.signal import fftconvolve, butter, sosfilt
from scipy.io import wavfile
SR=48000; D=119.0; N=int(SR*D); rng=np.random.default_rng(1998)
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
def taiko(t,g=1,f=70):
    tt=np.arange(int(2.2*SR))/SR; x=np.sin(2*np.pi*np.cumsum(f+60*np.exp(-tt*38))/SR)*np.exp(-tt*4.2)+.4*np.sin(2*np.pi*f*1.59*tt)*np.exp(-tt*9); k=filt(rng.normal(size=len(tt)),[200,2600],'band')*np.exp(-tt*70)*.8
    add(np.tanh((x+k)*1.4),t,.42*g,0,.7)
def slap(t,g=1): # 札を払う音
    tt=np.arange(int(.5*SR))/SR; n=rng.normal(size=(len(tt),2)); add(filt(n,[700,7500],'band')*(np.exp(-tt*75)+.10*np.exp(-tt*14))[:,None],t,.9*g,0,.6)
    add(filt(n,[140,500],'band')*np.exp(-tt*38)[:,None],t,1.3*g,0,.5)
def whoosh(t,L,g,lo,hi): # 通り過ぎる風切り
    n=noise(L); tt=np.linspace(0,1,len(n)); o=np.zeros_like(n)
    for b in range(6):
        c=lo*(hi/lo)**(1-(b+.5)/6); o+=filt(n,[c*.75,c*1.35],'band')*np.exp(-((tt-(b+.5)/6)*3.4)**2)[:,None]
    add(o*(np.minimum(1,tt*12)*(1-tt)**1.3)[:,None],t,g,0,.6)
bed(0,10.5,[40,220],.10); bed(10,20.5,[250,900],.10,lfo=.21,depth=.75); bed(10,20.5,[1500,4200],.018,lfo=.17,depth=.8)
bed(20,31.5,[90,700],.16,lfo=.16,depth=.7); bed(20,31.5,[1500,6000],.022,lfo=.16,depth=.85)
bed(31,40.4,[500,2400],.035,lfo=.23,depth=.8)
for i in range(16): # 鳥の声
    t=31.6+rng.uniform(0,7.6); tt=np.arange(int(.11*SR))/SR; f=rng.uniform(3200,4700); add(np.sin(2*np.pi*np.cumsum(f+900*np.sin(tt*rng.uniform(40,75)))/SR)*np.sin(np.pi*tt/.11)**2,t,.012,rng.uniform(-.8,.8),1.2)
bed(40,47,[90,600],.10,lfo=.14,depth=.7); bed(47,65,[60,300],.05,lfo=.1,depth=.4)
bed(76,92.4,[90,800],.15,lfo=.13,depth=.8); bed(76,92.4,[1200,5000],.02,lfo=.13,depth=.9)
bed(65.5,76,[300,1100],.03,lfo=.2,depth=.7); bed(92,100.4,[70,420],.18,lfo=.3,depth=.4,fin=.8,fout=.4)
bed(100,113.4,[250,1200],.085,lfo=.15,depth=.7,fin=3)
for i in range(3):
    tt=np.arange(int(.10*SR))/SR; add(np.sin(2*np.pi*1950*tt)*np.sin(np.pi*tt/.1)**.5,71.1+2*i,.018,.25,.9)
# --- 音楽 --- 主題 D E F# A(5音でかるたの和の響きへ寄せる)
for t,n in[(1.0,'D4'),(2.4,'A4'),(4.0,'G4'),(4.9,'E4'),(5.6,'D4'),(7.4,'A3'),(8.6,'D4')]: piano(m(n),t,.42,send=.9)
chord('D2 A2',5.6,4.6,.10,att=2.5)
for i,(ch,ar) in enumerate([('D2 A2 F3','D3 A3 E4 F4 A4'),('Bb1 F2 D3','Bb2 F3 D4 F4 A4'),('F2 C3 A3','F3 C4 G4 A4 C5'),('C2 G2 E3','C3 G3 D4 E4 G4')]):
    t=10+2.5*i; chord(ch,t,2.5,.085,att=1.1,bright=.6)
    for j,n in enumerate(ar.split()): piano(m(n),t+.5*j+rng.uniform(-.012,.012),.34+.1*(j==0)+.03*i)
piano(m('A5'),14.4,.5); piano(m('E6'),14.42,.3)
riser(22.8,2.2,.05)
for i,(ch,ar) in enumerate([('G1 D2 B2 F#3','G2 D3 A3 B3 F#4'),('A1 E2 C#3 E3','A2 E3 B3 C#4 E4'),('D2 A2 F#3 A3 D4','D3 A3 E4 F#4 A4 D5'),('G1 D2 B2 D4 F#4','G2 D3 B3 D4 F#4 A4')]):
    t=[20,22.5,25,28][i]; L=[2.5,2.5,3,3][i]; chord(ch,t,L,[.09,.11,.15,.13][i],att=1,bright=1 if i>1 else .8); q=ar.split()
    for j,n in enumerate(q): piano(m(n),t+L/len(q)*j,.42+.07*i)
boom(25,.75); [piano(m(n),25,.8) for n in('D2','D3','A4','D5','F#5')]
# 桜: オルゴールのように
for i,(ch,ar) in enumerate([('G2 D3 B3','D5 G5 B5 A5 G5 D5'),('A2 E3 C#4','C#5 E5 A5 B5 A5 E5'),('D2 A2 F#3 A3','A4 D5 F#5 A5 F#5 D5')]):
    t=31+3*i; chord(ch,t,3,.075,att=1,bright=.8)
    for j,n in enumerate(ar.split()): piano(m(n),t+.5*j,.40,send=.9)
    piano(m(ch.split()[0]),t,.4)
# 日食
chord('E2 B2 C3',40,2.9,.10,att=1.4,bright=.6); riser(40.4,2.1,.08); boom(42.6,.9,50)
chord('C2 G2 E3 B3 D4',42.6,2.2,.12,att=.5); chord('A1 E2 C3 G3 B3',44.8,2,.12,att=.7); chord('B4 E5',42.7,4,.035,att=1.5)
for t,n in[(42.8,'B4'),(43.6,'E5'),(44.4,'D5'),(45.2,'G4'),(45.9,'B4')]: piano(m(n),t,.45)
riser(45.0,2.0,.09); boom(47,.4)
# かるた: 琴に似た撥弦と、払う直前の静寂
def koto(n,t,v=.5,pan=0):
    f=hz(m(n)); tt=np.arange(int(3*SR))/SR; x=sum(np.sin(2*np.pi*f*k*np.sqrt(1+.0002*k*k)*tt+.3*np.exp(-tt*9)*k)*abs(np.sin(np.pi*k*.13))*2.2/k*np.exp(-tt*(1.3+.75*k)) for k in range(1,15) if f*k<14000)
    add(x*np.minimum(1,tt/.002),t,.13*v,pan,.75)
for t,n,v in[(47.8,'D4',.6),(48.0,'A3',.4),(49.0,'Eb4',.5),(49.8,'D4',.5),(50.9,'A4',.6),(51.5,'G4',.45),(51.8,'Eb4',.45),(52.8,'D4',.55),(53.6,'Bb3',.4),(54.3,'A3',.55)]: koto(n,t,v,rng.uniform(-.4,.4))
strings(m('D2'),48,6,.10,.4,2.5,.8); strings(m('A2'),50,4,.06,.4,2.5,.8)
for t,g in[(48.0,.35),(51.0,.4),(53.6,.35),(54.4,.4),(54.9,.5)]: taiko(t,g)
slap(56.0,1.0); taiko(56.02,1.25,58); boom(56.02,.8,45); whoosh(56.05,3.2,.16,250,4200)
strings(m('D5'),56.4,4.2,.035,.8,1.5,2); strings(m('A5'),57,4,.02,.8,1.8,2)
for t,n,v in[(57.6,'A5',.4),(58.4,'G5',.35),(59.2,'Eb5',.35),(60.0,'D5',.4)]: koto(n,t,v,.2)
chord('Bb1 F2 D3 A3',60.8,2,.12,att=.9); chord('C2 G2 E3 G3 D4',62.8,2.1,.14,att=.7); taiko(61,.5); [koto(n,61+.12*j,.5) for j,n in enumerate(['D4','G4','A4','D5'])]
for t,n in[(61.9,'F5'),(62.8,'E5'),(63.7,'G5')]: piano(m(n),t,.5)
# 大学、そして音の消えた街
for i,(ch,ar) in enumerate([('F2 C3 A3 C4','F3 C4 G4 A4 C5'),('C2 G2 E3 B3','C3 G3 D4 E4 B4')]):
    t=65+2.5*i; chord(ch,t,2.5,.10-.03*i,att=.9)
    for j,n in enumerate(ar.split()): piano(m(n),t+.5*j,.42-.05*i)
for t,n in[(70.6,'D4'),(72.0,'E4'),(73.4,'A3'),(74.8,'F4')]: piano(m(n),t,.36,send=1.1)
strings(m('A4'),71.2,4.6,.03,.6,2.2,1.5)
# 灯籠の海: 言葉が灯になる
for i,(ch,ar) in enumerate([('D2 A2 F3','D4 F4 A4 E5'),('Bb1 F2 D3 A3','D4 F4 A4 D5'),('G1 D2 Bb2 F3','Bb3 D4 F4 A4'),('A1 E2 C#3 G3','C#4 E4 G4 A4'),('D2 A2 F#3 A3 D4','D4 F#4 A4 E5 A5 F#5'),('G1 D2 B2 D4 F#4','D4 F#4 B4 A5 F#5 D5')]):
    t=[76,79,82,84.2,86.6,89.2][i]; L=[3,3,2.2,2.4,2.6,2.8][i]; chord(ch,t,L,[.055,.07,.08,.10,.14,.14][i],att=1.1,bright=.5+.1*i); q=ar.split()
    for j,n in enumerate(q): piano(m(n),t+L/len(q)*j,.34+.035*i,send=.8)
boom(86.6,.45)
# 都市
riser(90.6,1.4,.06); boom(92,.7)
for i,(b,ar) in enumerate([('B1','D4 F#4 C#5 F#4'),('G1','D4 B4 F#5 B4'),('D2','D4 A4 E5 A4'),('A1','E4 A4 C#5 A4')]):
    t=92+2*i; strings(m(b),t,1.9,.17,.9,.15,.4); strings(m(b)+7,t,1.9,.11,.9,.4,.5); chord(' '.join(ar.split()[:3]),t,1.9,.055,att=.7)
    for j in range(8):
        piano(m(ar.split()[j%4]),t+.25*j,.36+.12*(j%4==0),pan=.5*(-1)**j)
        tt=np.arange(int(.22*SR))/SR; add(np.sin(2*np.pi*np.cumsum(45+70*np.exp(-tt*45))/SR)*np.exp(-tt*16),t+.25*j,.16 if j%2==0 else .07,0,.1)
# 日の出: 序歌の主題を全奏で
riser(101.4,2.6,.08)
P=[('G1 D2 B2 F#3','G2 D3 B3 D4 F#4 A4'),('A1 E2 C#3 A3','A2 E3 A3 C#4 E4 A4'),('D2 A2 F#3 D4 A4','D3 A3 D4 F#4 A4 D5'),('B1 F#2 D3 B3 F#4','B2 F#3 B3 D4 F#4 B4'),('G1 D2 B2 D4 B4','G2 D3 B3 D4 G4 B4'),('A1 E2 C#3 E4 A4 C#5','A2 E3 C#4 E4 A4 C#5')]
TT=[100,102,104,106.4,108.8,111,113.2]
for i,(ch,ar) in enumerate(P):
    t=TT[i]; L=TT[i+1]-t; chord(ch,t,L,[.07,.09,.13,.135,.15,.15][i],att=.8,bright=.7+.12*i)
    for j,n in enumerate(ar.split()): piano(m(n),t+L/6*j,.36+.05*i)
    if i>=2: strings(m(ch.split()[0]),t,L,.12,.8,.4,.8)
for t,n in[(104,'D5'),(104.9,'A5'),(105.7,'G5'),(106.4,'F#5'),(107.8,'D5'),(108.8,'B4'),(109.6,'D5'),(110.3,'G5'),(111,'E5')]: piano(m(n),t,.8); strings(m(n),t,1.2,.09,1.1,.25,.8)
boom(104,.9); taiko(104,.6); riser(111.2,2,.08); boom(113.1,.55)
chord('D2 A2 E3 F#3',113.3,4,.08,att=.8,rel=2)
for t,n,v in[(113.6,'D3',.4),(113.6,'A3',.4),(114.6,'D4',.42),(115.4,'A4',.42),(116.2,'E5',.42)]: piano(m(n),t,v,send=.9)
# --- 残響・マスター ---
L=int(4.2*SR); tt=np.arange(L)/SR; ir=rng.normal(size=(L,2))
ir=.55*filt(ir,2200,'low')*np.exp(-tt*1.45)[:,None]+.45*filt(ir,[300,7000],'band')*np.exp(-tt*2.9)[:,None]; ir[:int(.018*SR)]=0; ir/=np.sqrt((ir**2).sum(0))
w=np.stack([fftconvolve(wet[:,c],ir[:,c])[:N] for c in(0,1)],1)
x=dry+.85*filt(w,110,'high'); x=filt(x,26,'high'); 
env=np.sqrt(filt((x**2).mean(1),2.5,'low',1).clip(1e-9)); x*=(1/np.maximum(1,(env/.10))**.35)[:,None]
x/=np.percentile(np.abs(x),99.97); x=np.tanh(x*1.05)*.88; t=np.arange(N)/SR; x*=(ss(t,0,.3)*ss(D-t,0,2.2))[:,None]
wavfile.write(sys.argv[1],SR,(x*32767).astype(np.int16)); 
print('sec-rms',[round(float(20*np.log10(np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())+1e-9)),1) for a,b in[(0,10),(10,20),(20,31),(31,40),(40,47),(47,56),(56,65),(65,76),(76,92),(92,100),(100,113),(113,119)]])
