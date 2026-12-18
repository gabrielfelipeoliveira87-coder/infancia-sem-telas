import numpy as np,soundfile as sf,json,subprocess
F="/tmp/claude-0/s/316459767810/scratchpad/final/"; SR=48000; T=78.1; N=int(T*SR)
rng=np.random.default_rng(3)
dlg,_=sf.read(F+"dialogo.wav"); dlg=dlg[:N]; dlg=np.pad(dlg,((0,N-len(dlg)),(0,0)))
mus,_=sf.read("/tmp/claude-0/s/316459767810/scratchpad/music/trilha.wav"); mus=np.pad(mus[:N],((0,max(0,N-len(mus))),(0,0)))
W=json.load(open(F+"words.json"))
# ducking da trilha sob as falas
g=np.full(N,0.32)
for s,e,_ in W: g[int(max(0,s-0.15)*SR):int((e+0.25)*SR)]=0.11
g[int(74.4*SR):]=0.5; g[int(48.5*SR):int(49.6*SR)]=np.maximum(g[int(48.5*SR):int(49.6*SR)],0.4)
k=int(0.12*SR); g=np.convolve(g,np.ones(k)/k,"same")
sfx=np.zeros(N)
t=lambda d:np.arange(int(d*SR))/SR
def put(x,at,v=1):
    i=int(at*SR); x=x[:max(0,N-i)]; sfx[i:i+len(x)]+=v*x
def lp(x,k): return np.convolve(x,np.ones(k)/k,"same")
def whoosh(d=0.5):
    n=rng.standard_normal(int(d*SR)); y=lp(n,8)-lp(n,60); tt=t(d); return y*np.sin(np.pi*tt/d)**2*0.6
def boom(d=1.2):
    tt=t(d); return np.sin(2*np.pi*48*tt*(1+0.8*np.exp(-tt*8)))*np.exp(-tt*3.5)
def riser(d=1.4):
    tt=t(d); n=rng.standard_normal(len(tt)); return (lp(n,4)-lp(n,40))*(tt/d)**2*0.5
def buzz(d=0.45):
    tt=t(d); return np.sign(np.sin(2*np.pi*180*tt))*0.15*(np.sin(2*np.pi*25*tt)>0)
def bell(f,d=1.5):
    tt=t(d); return (np.sin(2*np.pi*f*tt)+0.4*np.sin(2*np.pi*2.76*f*tt))*np.exp(-tt*3)*0.25
def thump(): tt=t(0.3); return np.sin(2*np.pi*70*tt*(1+np.exp(-tt*30)))*np.exp(-tt*14)*0.8
for c,v in [(6.3,0.25),(11.8,0.2),(16.1,0.45),(24.0,0.3),(30.2,0.35),(39.6,0.25),(59.5,0.45),(69.5,0.3),(74.4,0.3)]: put(whoosh(),c-0.25,v)
put(riser(),48.1,0.5); put(boom(),49.5,0.7); put(whoosh(0.7),49.2,0.5)
for a in [49.8,50.4,51.0,55.0,55.5]: put(buzz(),a,0.6)
put(thump(),30.9,0.6)
for j,f in enumerate([1046.5,1318.5,1568,2093]): put(bell(f),74.5+j*0.18,0.5)
sfx=np.stack([sfx,sfx],1)
out=dlg*1.0+mus*g[:,None]+sfx
sf.write(F+"mix_raw.wav",out/max(1,np.abs(out).max()/0.98),SR)
subprocess.run(["ffmpeg","-v","error","-y","-i",F+"mix_raw.wav","-af","loudnorm=I=-14:TP=-1:LRA=11","-ar","48000",F+"mix.wav"],check=True)
# legendas ASS palavra por palavra
ts=lambda x:f"0:{int(x//60):02d}:{x%60:05.2f}"
L=["[Script Info]","PlayResX: 1080","PlayResY: 1920","","[V4+ Styles]",
"Format: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, BackColour, Bold, BorderStyle, Outline, Shadow, Alignment, MarginV",
"Style: W,Montserrat Black,92,&H00FFFFFF,&H00000000,&H90000000,1,1,6,4,2,640","","[Events]","Format: Layer, Start, End, Style, Text"]
for i,(s,e,w) in enumerate(W):
    w=w.replace("Vils","views")
    end=min(W[i+1][0],e+0.35) if i+1<len(W) else e+0.5
    L.append(f"Dialogue: 0,{ts(s)},{ts(max(end,s+0.12))},W,{{\\fscx75\\fscy75\\t(0,90,\\fscx100\\fscy100)}}{w}")
open(F+"subs.ass","w").write("\n".join(L))
OUT="/home/user/infancia-sem-telas/videos/irmao-influencer/O_irmao_mais_velho_influencer.mp4"
subprocess.run(["ffmpeg","-v","error","-y","-i",F+"video_sem_audio.mp4","-i",F+"mix.wav","-vf","ass="+F+"subs.ass,fade=t=in:st=0:d=0.3,fade=t=out:st=77.3:d=0.8",
 "-c:v","libx264","-crf","19","-preset","medium","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-movflags","+faststart","-shortest",OUT],check=True)
print("ok")
