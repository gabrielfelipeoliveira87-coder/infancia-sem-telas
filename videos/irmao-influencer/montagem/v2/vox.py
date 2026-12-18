import json,base64,urllib.request,wave,sys,time
O="/tmp/claude-0/s/316459767810/scratchpad/vox/"
VOZ={"leo":"Puck","davi":"Leda","gabriel":"Achird"}
EST={"leo":"Voz de adolescente brasileiro de 16 anos, jovem e energética, como youtuber.",
"davi":"Voz de criança brasileira de 7 anos, bem fininha, aguda, doce e inocente.",
"gabriel":"Voz de rapaz brasileiro de 20 anos, calma, acolhedora e confiante, com um sorriso na voz."}
LINES=json.load(open(O+"lines.json"))
who=sys.argv[1]
ls=[l for l in LINES if l["who"]==who]
txt="\n\n".join(f'[{l["dir"]}] {l["text"]} [pausa de 2 segundos]' for l in ls)
prompt=(f"Leia em português do Brasil, como dublagem de animação. {EST[who]} Leia cada fala UMA vez, na ordem, com a emoção indicada entre colchetes, e faça uma pausa de 2 segundos de silêncio entre uma fala e outra. Não leia o que está entre colchetes.\n\n"+txt)
body={"contents":[{"parts":[{"text":prompt}]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":VOZ[who]}}}}}
r=urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent",json.dumps(body).encode(),{"Content-Type":"application/json","x-goog-api-key":"placeholder"})
try: d=json.load(urllib.request.urlopen(r,timeout=300))
except urllib.error.HTTPError as e: print("HTTP",e.code,e.read()[:300].decode()); sys.exit(1)
pcm=base64.b64decode(d["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])
with wave.open(O+who+".wav","wb") as w: w.setnchannels(1);w.setsampwidth(2);w.setframerate(24000);w.writeframes(pcm)
print(who,len(pcm)/48000,"s",len(ls),"falas")
