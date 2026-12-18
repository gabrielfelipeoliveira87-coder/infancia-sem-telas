import subprocess
U="/root/.claude/uploads/59abf02d-db07-5c24-936c-6336754e090b/"
C="/home/user/infancia-sem-telas/videos/irmao-influencer/clipes/"
O="/tmp/claude-0/s/316459767810/scratchpad/h/"
SEG=[(C+"clipe01_original.mp4",0,6.3),(C+"clipe02_original.mp4",0.8,6.3),(U+"33fd1a11-242092.mp4",0,4.3),
(U+"62f790bb-242101.mp4",0.5,8.4),(U+"002300a1-242094.mp4",0,6.2),(U+"a25bf296-242102.mp4",0,9.4),
(U+"65dc74d4-242097.mp4",0,9.9),(U+"322c9aff-242103.mp4",0,10.0),(U+"33c6652f-242109.mp4",0,10.0),(U+"c28b7298-242110.mp4",0,10.0)]
l=open(O+"v.txt","w")
for i,(f,a,b) in enumerate(SEG):
    subprocess.run(["ffmpeg","-v","error","-y","-ss",str(a),"-t",str(b-a),"-i",f,"-vf","scale=1920:1080:flags=lanczos,unsharp=5:5:0.4,fps=30,setsar=1","-an","-c:v","libx264","-crf","17","-preset","fast","-pix_fmt","yuv420p",f"{O}s{i:02d}.mp4"],check=True)
    l.write(f"file '{O}s{i:02d}.mp4'\n")
l.close()
subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i",O+"v.txt","-c","copy",O+"video.mp4"],check=True); print("ok")
