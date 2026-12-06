"""Generate Hebrew narration with edge-tts, plus word timings (JSON).
Usage: python3 scripts/tts.py <voice> <niqqud|plain> <out.mp3>
Text lives in scripts/narration_*.txt so it can be edited without touching code."""
import asyncio, json, os, sys, pathlib
import edge_tts

voice, variant, out = sys.argv[1], sys.argv[2], pathlib.Path(sys.argv[3])
root = pathlib.Path(__file__).resolve().parent
text = (root / f"narration_{variant}.txt").read_text(encoding="utf-8").strip().replace("\n", " ")
proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")

async def main():
    com = edge_tts.Communicate(text, voice, proxy=proxy, boundary="WordBoundary")
    words = []
    with open(out, "wb") as f:
        async for ch in com.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                words.append({"start": ch["offset"] / 1e7,
                              "end": (ch["offset"] + ch["duration"]) / 1e7,
                              "text": ch["text"]})
    out.with_suffix(".words.json").write_text(json.dumps(words, ensure_ascii=False, indent=1), encoding="utf-8")
    print(out, len(words), "words")

asyncio.run(main())
