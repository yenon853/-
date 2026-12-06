"""Generate each narration segment separately (keeps niqqud = correct pronunciation),
trim the silence, and save WAV + measured duration. Usage: gen_segments.py <voice-id> <outdir>"""
import asyncio, os, sys, json, pathlib, subprocess
import edge_tts
voice, outdir = sys.argv[1], pathlib.Path(sys.argv[2]); outdir.mkdir(parents=True, exist_ok=True)
root = pathlib.Path(__file__).resolve().parent
segs = [l.split("|", 1) for l in (root/"segments.txt").read_text(encoding="utf-8").splitlines() if l and not l.startswith("#")]
proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
def dur(f): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(f)]))
async def main():
    meta=[]
    for sid, text in segs:
        mp3 = outdir/f"{sid}.mp3"; wav = outdir/f"{sid}.wav"
        for attempt in range(5):  # the free service sometimes drops a connection: retry with backoff
            try:
                words=[]
                with open(mp3,"wb") as f:
                    async for ch in edge_tts.Communicate(text.strip(), voice, proxy=proxy, boundary="WordBoundary").stream():
                        if ch["type"]=="audio": f.write(ch["data"])
                        elif ch["type"]=="WordBoundary": words.append([ch["offset"]/1e7,(ch["offset"]+ch["duration"])/1e7,ch["text"]])
                break
            except Exception as e:
                print(f"  retry {sid} ({type(e).__name__})"); await asyncio.sleep(2+3*attempt)
        else:
            raise SystemExit(f"TTS failed for {sid}")
        await asyncio.sleep(0.4)
        lead=words[0][0] if words else 0  # leading silence that gets trimmed
        words=[[round(a-lead,3),round(b-lead,3),w] for a,b,w in words]
        # trim leading/trailing silence only (no tempo change)
        af = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
        subprocess.run(["ffmpeg","-y","-v","error","-i",str(mp3),"-af",af,"-ar","48000","-ac","1",str(wav)],check=True)
        meta.append({"id":sid,"text":text.strip(),"dur":round(dur(wav),3),"words":words})
    (outdir/"segments.json").write_text(json.dumps(meta,ensure_ascii=False,indent=1),encoding="utf-8")
    for m in meta: print(f"{m['id']} {m['dur']:.2f}s")
    print("speech total", round(sum(m['dur'] for m in meta),2))
asyncio.run(main())
