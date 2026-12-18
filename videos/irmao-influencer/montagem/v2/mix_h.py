import numpy as np,soundfile as sf,json,subprocess
H="/tmp/claude-0/s/316459767810/scratchpad/h/"; V="/tmp/claude-0/s/316459767810/scratchpad/vox/"; SR=48000; T=79.7; N=int(T*SR)
rng=np.random.default_rng(11)
vox,_=sf.read(V+"vozes.wav"); vox=np.pad(vox[:N],(0,max(0,N-len(vox))))
t=lambda d:np.arange(int(d*SR))/SR
amb=np.zeros(N); fx=np.zeros(N)
def put(buf,x,at,v=1.0):
    i=int(at*SR); x=x[:max(0,N-i)]; buf[i:i+len(x)]+=v*x
def lp(x,k): return np.convolve(x,np.ones(k)/k,"same")
def fade(x,a=0.3):
    k=int(a*SR); x=x.copy(); x[:k]*=np.linspace(0,1,k); x[-k:]*=np.linspace(1,0,k); return x
def roomtone(d): n=rng.standard_normal(int(d*SR)); return fade(lp(lp(n,200),200)*1.5+np.sin(2*np.pi*120*t(d))*0.004)
def wind(d):
    n=rng.standard_normal(int(d*SR)); y=lp(n,120); m=0.6+0.4*np.sin(2*np.pi*0.15*t(d)+1); return fade(y*m*0.6)
def chirp(at,v):
    d=rng.uniform(0.06,0.14); tt=t(d); f0=rng.uniform(2600,4200); f=f0+rng.uniform(600,1500)*np.sin(2*np.pi*rng.uniform(8,20)*tt)
    y=np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*tt/d); put(amb,y,at,v)
def birds(a,b,dens,v):
    x=a
    while x<b:
        n=rng.integers(1,4)
        for j in range(n): chirp(x+j*0.16,v)
        x+=rng.exponential(1/dens)
def crickets(a,b,v):
    d=b-a; tt=t(d); y=np.sin(2*np.pi*4600*tt)*(np.sin(2*np.pi*28*tt)>0.3)*(np.sin(2*np.pi*0.9*tt)>-0.2); put(amb,fade(y,0.5),a,v)
def whoosh(d=0.6): n=rng.standard_normal(int(d*SR)); return (lp(n,6)-lp(n,50))*np.sin(np.pi*t(d)/d)**2
def kick(): tt=t(0.25); return np.sin(2*np.pi*95*tt*(1+np.exp(-tt*40)))*np.exp(-tt*20)+lp(rng.standard_normal(len(tt)),2)*np.exp(-tt*90)*0.5
def wallhit(): tt=t(0.3); return np.sin(2*np.pi*140*tt)*np.exp(-tt*25)*0.8+lp(rng.standard_normal(len(tt)),3)*np.exp(-tt*60)*0.6
def thud(): tt=t(0.4); return np.sin(2*np.pi*55*tt*(1+0.5*np.exp(-tt*20)))*np.exp(-tt*10)
def step(): tt=t(0.12); return lp(rng.standard_normal(len(tt)),5)*np.exp(-tt*45)*0.9
def boom(): tt=t(1.6); return np.sin(2*np.pi*45*tt*(1+0.7*np.exp(-tt*6)))*np.exp(-tt*2.8)
def riser(d=1.5): tt=t(d); n=rng.standard_normal(len(tt)); return (lp(n,3)-lp(n,30))*(tt/d)**2.5
def ping(f=1760): tt=t(0.35); return (np.sin(2*np.pi*f*tt)+0.5*np.sin(2*np.pi*f*1.5*tt))*np.exp(-tt*12)*0.5
def buzz(d=0.5): tt=t(d); return lp(np.sign(np.sin(2*np.pi*170*tt)),3)*0.25*(np.sin(2*np.pi*14*tt)>0)
def bell(f,d=1.4): tt=t(d); return (np.sin(2*np.pi*f*tt)+0.35*np.sin(2*np.pi*2.76*f*tt))*np.exp(-tt*3)*0.35
def beep(): tt=t(0.12); return np.sin(2*np.pi*1500*tt)*np.sin(np.pi*tt/0.12)*0.4
# ambientes
put(amb,roomtone(16.1),0,1.0); put(amb,roomtone(10.0),49.5,1.0)
put(amb,wind(33.4)*1.0,16.1,0.5); put(amb,wind(20.2),59.5,0.5)
birds(16.2,49.3,0.9,0.05); birds(59.6,79.5,0.6,0.04); crickets(49.6,59.4,0.025)
# efeitos
put(fx,beep(),11.85,0.6)                                  # começa a gravar
for a in [4.9,5.4,5.9]: put(fx,step(),a,0.35)              # Davi saindo
put(fx,whoosh(),15.8,0.35)                                 # transição pro quintal
for a,f in [(16.35,kick),(16.85,wallhit),(23.4,kick),(23.9,wallhit)]: put(fx,f(),a,0.7)
put(fx,whoosh(0.5),30.2,0.45); put(fx,thud(),30.85,0.8); put(fx,thud(),31.7,0.6)   # defesa
put(fx,ping(2093),41.4,0.25)                                # celular do Gabriel
put(fx,riser(),48.0,0.45); put(fx,boom(),49.5,0.8)          # virada pra noite
for k,a in enumerate([50.0,50.5,50.9,51.2,51.5,51.75,52.0,52.2,52.4,54.5,54.7,54.9,55.1,55.3]): put(fx,ping(1760 if k%2 else 2349),a,0.45)
for a in [49.9,51.0,54.6]: put(fx,buzz(),a,0.5)
put(fx,whoosh(0.6),59.2,0.4)
for a in np.arange(59.5,60.9,0.27): put(fx,step(),a,0.5)    # Léo chegando correndo
for a in [68.9,69.3]: put(fx,kick(),a,0.6)
for a in [75.0,76.4,77.6,78.7]: put(fx,kick(),a,0.45)
for j,f in enumerate([1046.5,1318.5,1568,2093]): put(fx,bell(f),78.4+j*0.15,0.6)
mix=vox*1.0+amb*1.0+fx*0.9
sf.write(H+"mix_raw.wav",mix/max(1,np.abs(mix).max()/0.98),SR)
subprocess.run(["ffmpeg","-v","error","-y","-i",H+"mix_raw.wav","-af","loudnorm=I=-14:TP=-1:LRA=11","-ar","48000","-ac","2",H+"mix.wav"],check=True)
# legendas com a pontuação do roteiro
W=json.load(open(H+"words.json")); L=json.load(open(V+"lines.json"))
for l in L:
    toks=l["text"].replace("...","… ").split(); idx=[i for i,(s,e,w) in enumerate(W) if l["s"]-0.4<=s<=l["e"]+0.9]
    if len(idx)==len(toks):
        for i,tk in zip(idx,toks): W[i]=[W[i][0],W[i][1],tk.replace("…","...")]
    else: print("sem alinhamento:",l["text"],len(idx),len(toks))
ts=lambda x:f"0:{int(x//60):02d}:{x%60:05.2f}"
A=["[Script Info]","PlayResX: 1920","PlayResY: 1080","","[V4+ Styles]",
"Format: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, BackColour, Bold, BorderStyle, Outline, Shadow, Alignment, MarginV",
"Style: W,Montserrat Black,88,&H00FFFFFF,&H00000000,&H90000000,1,1,6,4,2,150","","[Events]","Format: Layer, Start, End, Style, Text"]
for i,(s,e,w) in enumerate(W):
    end=min(W[i+1][0],e+0.35) if i+1<len(W) else e+0.6
    A.append(f"Dialogue: 0,{ts(s)},{ts(max(end,s+0.12))},W,{{\\fscx75\\fscy75\\t(0,90,\\fscx100\\fscy100)}}{w}")
open(H+"subs.ass","w").write("\n".join(A))
OUT="/home/user/infancia-sem-telas/videos/irmao-influencer/O_irmao_mais_velho_influencer_v2.mp4"
subprocess.run(["ffmpeg","-v","error","-y","-i",H+"video.mp4","-i",H+"mix.wav","-vf","ass="+H+"subs.ass,fade=t=in:st=0:d=0.3,fade=t=out:st=78.9:d=0.8",
 "-c:v","libx264","-crf","21","-preset","medium","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-movflags","+faststart","-shortest",OUT],check=True)
print("ok")
