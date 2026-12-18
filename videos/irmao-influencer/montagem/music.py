import mido,subprocess,numpy as np,soundfile as sf
M="/tmp/claude-0/s/316459767810/scratchpad/music/"; SF="/usr/share/sounds/sf2/FluidR3_GM.sf2"; SR=48000
N=lambda s:{'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}[s[0]]+(1 if '#' in s else 0)+12*(int(s[-1])+1)
CH={'Am':['A2','C4','E4','A4'],'F':['F2','C4','F4','A4'],'C':['C3','C4','E4','G4'],'G':['G2','B3','D4','G4'],'Em':['E2','B3','E4','G4'],'Dm':['D3','A3','D4','F4'],'E':['E2','B3','E4','G#4']}
def section(name,bpm,chords,beats_per_chord,tracks,dur):
    mid=mido.MidiFile(ticks_per_beat=480); tpb=480
    meta=mido.MidiTrack(); meta.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(bpm))); mid.tracks.append(meta)
    for ch,(prog,style,vel) in enumerate(tracks):
        if ch==9: ch=10
        tr=mido.MidiTrack(); mid.tracks.append(tr); tr.append(mido.Message('program_change',program=prog,channel=ch))
        ev=[]
        for i,c in enumerate(chords):
            t0=i*beats_per_chord*tpb; L=beats_per_chord*tpb; notes=[N(n) for n in CH[c]]
            if style=='pad':
                for n in notes[1:]: ev+= [(t0,'on',n+(-12 if prog in(48,49) else 0),vel),(t0+L-10,'off',n+(-12 if prog in(48,49) else 0),0)]
            elif style=='bass':
                ev+=[(t0,'on',notes[0],vel),(t0+L-10,'off',notes[0],0)]
            elif style=='arp':
                seq=[notes[0]+12,notes[1],notes[2],notes[3],notes[2]+12 if False else notes[3]+5 if False else notes[2],notes[1]]
                step=tpb//2; k=0
                for t in range(0,L,step):
                    n=[notes[1],notes[2],notes[3],notes[2]][k%4]; ev+=[(t0+t,'on',n+12,vel),(t0+t+step*2,'off',n+12,0)]; k+=1
            elif style=='melody':
                mel=[notes[3]+12,notes[2]+12,notes[3]+12-1 if False else notes[1]+12]
                for j,n in enumerate(mel):
                    tt=t0+j*L//3; ev+=[(tt,'on',n,vel),(tt+L//3-20,'off',n,0)]
            elif style=='pizz':
                step=tpb//2
                for k,t in enumerate(range(0,L,step)):
                    n=[notes[0]+12,notes[2],notes[3],notes[2]][k%4]; ev+=[(t0+t,'on',n,vel),(t0+t+step,'off',n,0)]
            elif style=='ping':
                for k in range(0,L,tpb//2):
                    n=N('E6') if (k//(tpb//2))%2==0 else N('B5'); ev+=[(t0+k,'on',n,vel),(t0+k+tpb//4,'off',n,0)]
        ev.sort(key=lambda e:(e[0],e[1]=='on')); last=0
        for t,k,n,v in ev:
            tr.append(mido.Message('note_on' if k=='on' else 'note_off',note=max(0,min(127,n)),velocity=v,channel=ch,time=t-last)); last=t
    mid.save(M+name+".mid")
    subprocess.run(["fluidsynth","-ni","-g","0.8","-r",str(SR),"-F",M+name+".wav",SF,M+name+".mid"],check=True,capture_output=True)
    x,_=sf.read(M+name+".wav"); x=x[:int(dur*SR)]
    if len(x)<int(dur*SR): x=np.pad(x,((0,int(dur*SR)-len(x)),(0,0)))
    f=int(0.8*SR); x[:f]*=np.linspace(0,1,f)[:,None]; x[-f:]*=np.linspace(1,0,f)[:,None]
    return x/ (np.abs(x).max()+1e-9)
secs=[ # inicio, nome, bpm, acordes, batidas/acorde, faixas, duração
 (0.0,"A_triste",70,['Am','F','C','G','Am','F'],4,[(0,'arp',55),(48,'pad',45)],16.6),
 (16.1,"B_quintal",72,['Am','F','G'],4,[(0,'melody',60),(48,'pad',45)],8.4),
 (24.0,"C_alegre",104,['C','G','Am','F']*3,4,[(45,'pizz',75),(0,'arp',55),(48,'pad',40),(32,'bass',70)],26.0),
 (49.5,"D_noite",80,['Am','Am','F','E'],4,[(48,'pad',70),(9,'ping',50),(32,'bass',60)],10.3),
 (59.5,"E_emocao",72,['F','G','Em','Am','F','G','C','C'],4,[(0,'arp',60),(48,'pad',60),(0,'melody',55),(32,'bass',55)],18.6),
]
T=78.1; mix=np.zeros((int(T*SR)+SR,2))
for t0,name,bpm,ch,bpc,tr,d in secs:
    x=section(name,bpm,ch,bpc,tr,d); i=int(t0*SR); mix[i:i+len(x)]+=x[:len(mix)-i]
sf.write(M+"trilha.wav",mix[:int(T*SR)]/np.abs(mix).max()*0.9,SR); print("ok")
