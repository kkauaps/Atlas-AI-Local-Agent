import json,urllib.request,base64,sys
V="GIuLCSVfgJaUuh7hYOY8"
S=json.load(open('scripts.json'))
for k in sys.argv[1:]:
    lines=S[k]; text="  ".join(lines)
    body=json.dumps({"text":text,"model_id":"eleven_multilingual_v2","language_code":"pt","voice_settings":{"stability":0.4,"similarity_boost":0.8,"style":0.35,"use_speaker_boost":True,"speed":1.05}}).encode()
    req=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V}/with-timestamps?output_format=mp3_44100_192",data=body,headers={"xi-api-key":"proxy-injected","Content-Type":"application/json"})
    r=json.load(urllib.request.urlopen(req,timeout=180))
    open(k+".mp3","wb").write(base64.b64decode(r["audio_base64"]))
    json.dump({"text":text,"lines":lines,"alignment":r["alignment"]},open(k+"_align.json","w"),ensure_ascii=False)
    print(k, round(r["alignment"]["character_end_times_seconds"][-1],1), len(text.split()),"w")
