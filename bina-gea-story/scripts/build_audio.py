"""Build the timeline from the MEASURED narration segments, then:
narration.wav/mp3 (alone, aligned to the video), music.wav (synthesized here, no third-party file),
mix.wav (music about 18 dB under the voice), subtitles.srt, and web/timeline.js for the animation.
Usage: build_audio.py <segdir> <outdir>"""
import json, sys, pathlib, subprocess, re
import numpy as np, soundfile as sf

SR = 48000
segdir, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
root = pathlib.Path(__file__).resolve().parent.parent
segs = {m["id"]: m for m in json.loads((segdir/"segments.json").read_text(encoding="utf-8"))}

# ---- schedule: natural pauses between segments; the voice itself is never sped up ----
START = 1.30                      # after the spark lands
GAP = {"s2": .22, "s3": .22, "s4": .22, "s5": .45, "s6": .35, "s7": .30}
t = START; sched = {}
for sid in ["s1","s2","s3","s4","s5","s6","s7"]:
    t += GAP.get(sid, 0); sched[sid] = (round(t,3), round(t+segs[sid]["dur"],3)); t = sched[sid][1]
END = round(min(15.0, max(12.0, sched["s7"][1] + 0.8)), 2)
assert sched["s7"][1] <= 15.0 - 0.3, "narration too long for 15s: shorten text"
END = round(np.ceil(END*30)/30, 4)

# ---- narration track ----
N = int(END*SR); voice = np.zeros(N, np.float32)
for sid,(a,b) in sched.items():
    y, sr = sf.read(segdir/f"{sid}.wav", dtype="float32"); assert sr == SR
    i = int(a*SR); voice[i:i+len(y)] += y[:N-i]
active = np.abs(voice) > 0.01
def rms_db(x): return 20*np.log10(np.sqrt(np.mean(x**2))+1e-12)
v_db = rms_db(voice[active]); voice *= 10**((-18 - v_db)/20)        # speech RMS at -18 dBFS
v_db = rms_db(voice[active])

# ---- music: upbeat electronic loop, synthesized (free to use) ----
bpm = 118; beat = 60/bpm; tt = np.arange(N)/SR
rng = np.random.default_rng(7); music = np.zeros(N)
def env(n, a, d): x = np.arange(n)/SR; return np.minimum(x/a,1)*np.exp(-x/d)
def add(sig, at):
    i = int(at*SR); j = min(N, i+len(sig));
    if i < N: music[i:j] += sig[:j-i]
# chords I–V–vi–IV in A major, one bar each
chords = [[57,61,64,69],[52,56,59,64],[54,57,61,66],[50,54,57,62]]
hz = lambda m: 440*2**((m-69)/12)
nb = int(END/beat)+2
for k in range(nb):
    at = k*beat; bar = (k//4) % 4; ch = chords[bar]
    # soft kick
    n=int(.25*SR); x=np.arange(n)/SR; f=50+90*np.exp(-x*35)
    add(0.55*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x*14), at)
    # offbeat hat
    n=int(.05*SR); h=rng.standard_normal(n); h=np.diff(h,prepend=0); add(0.10*h*env(n,.001,.012), at+beat/2)
    # light clap on 2 and 4
    if k%2==1:
        n=int(.12*SR); c=rng.standard_normal(n)*env(n,.002,.04); add(0.12*c, at)
    # plucked arpeggio, 8th notes
    for s in range(2):
        m = ch[(k*2+s) % 4] + 12; n=int(.35*SR); x=np.arange(n)/SR
        p = (np.sin(2*np.pi*hz(m)*x)+.35*np.sin(2*np.pi*2*hz(m)*x))*env(n,.004,.12)
        add(0.16*p, at+s*beat/2)
    # bass on the beat
    n=int(beat*SR*.9); x=np.arange(n)/SR; add(0.22*np.sin(2*np.pi*hz(ch[0]-24)*x)*env(n,.005,.25), at)
# warm pad
for bar in range(nb//4+1):
    a=bar*4*beat; n=int(4*beat*SR); x=np.arange(n)/SR; ch=chords[bar%4]
    pad=sum(np.sin(2*np.pi*hz(m)*x+np.sin(2*np.pi*.3*x)) for m in ch)/len(ch)
    add(0.10*pad*np.minimum(x/.3,1)*np.minimum((4*beat-x)/.3,1), a)
fade = np.minimum(tt/0.6, 1) * np.minimum((END-tt)/1.2, 1)
music *= np.clip(fade,0,1)
m_db = rms_db(music); music *= 10**((v_db - 18 - m_db)/20)        # ~18 dB under the voice
music = music.astype(np.float32)

mix = voice + music
peak = np.max(np.abs(mix)); g = 0.89/peak; mix *= g; voice *= g; music *= g   # normalize mix to -1 dBFS peak (ratio unchanged)
sf.write(out/"narration.wav", voice, SR); sf.write(out/"music.wav", music, SR); sf.write(out/"mix.wav", mix, SR)
subprocess.run(["ffmpeg","-y","-v","error","-i",str(out/"narration.wav"),"-c:a","libmp3lame","-b:a","192k",str(out/"narration.mp3")],check=True)
vf = rms_db(voice[active]); print(f"voice RMS {vf:.1f} dBFS | music RMS {rms_db(music):.1f} dBFS | diff {vf-rms_db(music):.1f} dB | END {END}s")

# ---- subtitles (what is actually heard, without niqqud) ----
strip = lambda s: re.sub(r"[֑-ׇ]", "", s)
s5w = segs["s5"]["words"]; split = sched["s5"][0] + s5w[2][0] - 0.05     # before "הקהילה"
cues = [(*sched["s1"], "קהילה גאה."), (*sched["s2"], "לומדת."), (*sched["s3"], "משתפת."), (*sched["s4"], "יוצרת."),
        (sched["s5"][0], split, "בינה גאה:"), (split, sched["s5"][1], "הקהילה שמחברת בין מגדר,\nזהות ובינה מלאכותית."),
        (*sched["s6"], "ההצטרפות בחינם."), (*sched["s7"], "לחצו על הקישור.")]
assert strip(" ".join(c[2] for c in cues)).replace("\n"," ").split() == \
       strip((root/"scripts/narration_plain.txt").read_text(encoding="utf-8")).split(), "subtitles != narration text"
def ts(x): ms=int(round(x*1000)); return f"{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}"
srt = "\n".join(f"{i}\n{ts(a)} --> {ts(min(b+0.15, cues[i][0]-0.01) if i < len(cues) else b+0.3)}\n{txt}\n" for i,(a,b,txt) in enumerate(cues,1))
(out/"subtitles.srt").write_text(srt, encoding="utf-8")

# ---- timeline for the animation (all visuals keyed to the measured speech) ----
tl = {"end": END, "speech": sched, "taglineAt": round(sched["s5"][0] + s5w[2][0] - 0.1, 3)}
(out/"timeline.json").write_text(json.dumps(tl, indent=1), encoding="utf-8")
(root/"web/timeline.js").write_text("window.TIMELINE = " + json.dumps(tl) + ";\n", encoding="utf-8")
for k,(a,b) in sched.items(): print(f"  {k} {a:6.2f} – {b:6.2f}")
