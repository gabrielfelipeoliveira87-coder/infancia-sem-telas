import json,subprocess,numpy as np,soundfile as sf
V="/tmp/claude-0/s/316459767810/scratchpad/vox/"; SR=48000
L=json.load(open(V+"lines.json"))
def segs(w):
    out=subprocess.run(["ffmpeg","-i",V+w+".wav","-af","silencedetect=noise=-40dB:d=0.7","-f","null","-"],capture_output=True,text=True).stderr
    import re
    st=[float(x) for x in re.findall(r"silence_start: ([0-9.]+)",out)]; en=[float(x) for x in re.findall(r"silence_end: ([0-9.]+)",out)]
    dur=float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",V+w+".wav"],capture_output=True,text=True).stdout)
    starts=[0.0]+en; ends=st+[dur]
    return [(a,b) for a,b in zip(starts,ends) if b-a>0.25]
T=79.5; track=np.zeros(int(T*SR)); log=[]
for w in ["leo","davi","gabriel"]:
    sg=segs(w); ls=[l for l in L if l["who"]==w]; assert len(sg)==len(ls),(w,len(sg),len(ls))
    for (a,b),l in zip(sg,ls):
        slot=l["e"]-l["s"]; d=b-a+0.1
        tempo=min(1.3,max(1.0,d/slot)) if d>slot else 1.0
        af=f"atrim={max(0,a-0.05)}:{b+0.05},asetpts=PTS-STARTPTS"
        if w=="davi": af+=",asetrate=24000*1.16,aresample=24000,atempo=0.8621"
        if tempo>1.0: af+=f",atempo={tempo:.3f}"
        af+=",aresample=48000"
        subprocess.run(["ffmpeg","-v","error","-y","-i",V+w+".wav","-af",af,"-ac","1",V+"tmp.wav"],check=True)
        x,_=sf.read(V+"tmp.wav"); i=int(l["s"]*SR); x=x[:len(track)-i]; track[i:i+len(x)]+=x
        log.append((l["s"],round(l["s"]+len(x)/SR,2),l["e"],w,round(tempo,2),l["text"]))
for r in sorted(log): print(r)
sf.write(V+"vozes.wav",track/np.abs(track).max()*0.9,SR)
