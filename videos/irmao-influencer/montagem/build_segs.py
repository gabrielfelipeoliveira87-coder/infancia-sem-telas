import subprocess,json
U="/root/.claude/uploads/59abf02d-db07-5c24-936c-6336754e090b/"
C="/home/user/infancia-sem-telas/videos/irmao-influencer/clipes/"
O="/tmp/claude-0/s/316459767810/scratchpad/final/"
SEG=[ # nome, arquivo, inicio, fim, [(t,x)], audio
("01_quarto_grito",C+"clipe01_original.mp4",0,6.3,[(0,330),(4.5,330),(5.5,800)],True),
("02_davi_chora",C+"clipe02_original.mp4",0.8,6.3,[(0,300),(10,380)],True),
("03_leo_grava",U+"33fd1a11-242092.mp4",0,4.3,[(0,465)],True),
("04_quintal_portao",U+"62f790bb-242101.mp4",0.5,8.4,[(0,730),(3.8,730),(4.3,280),(9,280)],True),
("05_bora",U+"002300a1-242094.mp4",0,6.2,[(0,200),(4.3,200),(5.0,598)],True),
("06_defesa",U+"a25bf296-242102.mp4",0,9.4,[(0,300),(2.3,320),(2.9,800),(4.8,800),(5.5,480)],True),
("07_posso_postar",U+"65dc74d4-242097.mp4",0,9.9,[(0,470),(4.7,470),(5.2,580)],True),
("08_um_milhao",U+"322c9aff-242103.mp4",0,10.0,[(0,438)],True),
("09_jogo",U+"33c6652f-242109.mp4",0,10.0,[(0,320),(2.5,320),(3.0,640),(6.0,640),(6.4,320),(7.8,320),(8.2,640),(9.0,640),(9.6,450)],True),
("10_gabriel_final",U+"c28b7298-242110.mp4",0,4.9,[(0,358)],True),
("11_irmaos_jogando",U+"c28b7298-242110.mp4",6.3,10.0,[(0,530)],False),
]
def expr(k):
    if len(k)==1: return str(k[0][1])
    e=str(k[-1][1])
    for i in range(len(k)-2,-1,-1):
        (t0,x0),(t1,x1)=k[i],k[i+1]
        e=f"if(lt(t,{t1}),{x0}+({x1}-{x0})*(t-{t0})/{t1-t0},{e})"
    return f"if(lt(t,{k[0][0]}),{k[0][1]},{e})"
lst=open(O+"v.txt","w"); al=open(O+"a.txt","w"); T=0; marks=[]
for n,f,a,b,k,aud in SEG:
    d=b-a; k=[(t-0,x) for t,x in k]
    vf=f"crop=405:720:'clip({expr(k)},0,875)':0,scale=1080:1920:flags=lanczos,unsharp=5:5:0.5,fps=30,setsar=1"
    subprocess.run(["ffmpeg","-v","error","-y","-ss",str(a),"-t",str(d),"-i",f,"-vf",vf,"-an","-c:v","libx264","-crf","17","-preset","fast","-pix_fmt","yuv420p",O+n+".mp4"],check=True)
    if aud: subprocess.run(["ffmpeg","-v","error","-y","-ss",str(a),"-t",str(d),"-i",f,"-vn","-af","loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000","-ac","2",O+n+".wav"],check=True)
    else: subprocess.run(["ffmpeg","-v","error","-y","-f","lavfi","-i","anullsrc=r=48000:cl=stereo","-t",str(d),O+n+".wav"],check=True)
    lst.write(f"file '{O+n}.mp4'\n"); al.write(f"file '{O+n}.wav'\n"); marks.append((n,round(T,3),round(T+d,3))); T+=d
lst.close(); al.close()
subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i",O+"v.txt","-c","copy",O+"video_sem_audio.mp4"],check=True)
subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i",O+"a.txt",O+"dialogo.wav"],check=True)
json.dump(marks,open(O+"marks.json","w")); print(marks); print("TOTAL",T)
