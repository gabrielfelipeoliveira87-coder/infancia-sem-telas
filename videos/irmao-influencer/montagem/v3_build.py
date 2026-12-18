import json,subprocess,re,numpy as np,soundfile as sf
U="/root/.claude/uploads/59abf02d-db07-5c24-936c-6336754e090b/"; C="/home/user/infancia-sem-telas/videos/irmao-influencer/clipes/"
O="/tmp/claude-0/s/316459767810/scratchpad/v3/"; V="/tmp/claude-0/s/316459767810/scratchpad/vox/"; SR=48000
# (arquivo, inicio_antigo, fim_antigo, inicio_novo, fim_novo)
SEG=[(C+"clipe01_original.mp4",0,6.3,0.8,6.3),(C+"clipe02_original.mp4",0.8,6.3,1.2,6.3),(U+"33fd1a11-242092.mp4",0,4.3,0,4.3),
(U+"62f790bb-242101.mp4",0.5,8.4,1.2,8.4),(U+"002300a1-242094.mp4",0,6.2,1.6,6.2),(U+"a25bf296-242102.mp4",0,9.4,0,9.2),
(U+"65dc74d4-242097.mp4",0,9.9,1.3,9.0),(U+"322c9aff-242103.mp4",0,10.0,0,9.0),(U+"33c6652f-242109.mp4",0,10.0,0,9.6),(U+"c28b7298-242110.mp4",0,10.0,0,10.0)]
old0=[];new0=[];to=tn=0
for f,a,b,na,nb in SEG: old0.append(to); new0.append(tn); to+=b-a; tn+=nb-na
TN=tn
def remap(t):
    for i,(f,a,b,na,nb) in enumerate(SEG):
        if old0[i]<=t<old0[i]+(b-a) or i==len(SEG)-1:
            src=t-old0[i]+a
            if src<na-0.05 or src>nb+0.05: return None
            return new0[i]+src-na
# ---- vídeo
l=open(O+"v.txt","w")
for i,(f,a,b,na,nb) in enumerate(SEG):
    subprocess.run(["ffmpeg","-v","error","-y","-ss",str(na),"-t",str(nb-na),"-i",f,"-vf","scale=1920:1080:flags=lanczos,unsharp=5:5:0.4,eq=saturation=1.06:contrast=1.03,fps=30,setsar=1","-an","-c:v","libx264","-crf","17","-preset","fast","-pix_fmt","yuv420p",f"{O}s{i:02d}.mp4"],check=True)
    l.write(f"file '{O}s{i:02d}.mp4'\n")
l.close(); subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i",O+"v.txt","-c","copy",O+"video.mp4"],check=True)
# ---- vozes (voz fixa por personagem), encaixe com estica/encolhe para casar com a boca
L=json.load(open(V+"lines.json"))
def segs(w):
    out=subprocess.run(["ffmpeg","-i",V+w+".wav","-af","silencedetect=noise=-40dB:d=0.7","-f","null","-"],capture_output=True,text=True).stderr
    st=[float(x) for x in re.findall(r"silence_start: ([0-9.]+)",out)]; en=[float(x) for x in re.findall(r"silence_end: ([0-9.]+)",out)]
    dur=float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",V+w+".wav"],capture_output=True,text=True).stdout)
    return [(a,b) for a,b in zip([0.0]+en,st+[dur]) if b-a>0.25]
N=int(TN*SR)+SR; vox=np.zeros(N); spans=[]
CHAIN="highpass=f=90,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,equalizer=f=3000:t=q:w=1:g=2,aecho=0.85:0.6:35|60:0.12|0.06"
for w in ["leo","davi","gabriel"]:
    for (a,b),ln in zip(segs(w),[x for x in L if x["who"]==w]):
        s=remap(ln["s"]); e=remap(min(ln["e"],ln["e"])); 
        if e is None: e=s+(ln["e"]-ln["s"])
        slot=e-s; d=b-a+0.1; tempo=min(1.3,max(0.88,d/slot))
        af=f"atrim={max(0,a-0.05)}:{b+0.05},asetpts=PTS-STARTPTS"
        if w=="davi": af+=",asetrate=24000*1.16,aresample=24000,atempo=0.8621"
        af+=f",atempo={tempo:.3f},aresample=48000,{CHAIN}"
        subprocess.run(["ffmpeg","-v","error","-y","-i",V+w+".wav","-af",af,"-ac","1",O+"tmp.wav"],check=True)
        x,_=sf.read(O+"tmp.wav"); i=int(s*SR); x=x[:N-i]; vox[i:i+len(x)]+=x
        spans.append((s,s+len(x)/SR,ln["text"],w))
spans.sort(); json.dump(spans,open(O+"spans.json","w"),ensure_ascii=False)
for sp in spans: print(round(sp[0],2),round(sp[1],2),sp[3],sp[2][:40])
vox=vox[:int(TN*SR)]; sf.write(O+"vox.wav",vox/np.abs(vox).max()*0.9,SR); print("TOTAL",TN)
json.dump({"old0":old0,"new0":new0,"TN":TN},open(O+"map.json","w"))
