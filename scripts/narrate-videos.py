"""Synthesize one captioned voice track per lab. Keep intermediates out of the site."""
import argparse
from pathlib import Path
import json
import textwrap
import wave
import numpy as np
from speech import load_voice

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("model_path", type=Path)
parser.add_argument("ids", nargs="*", help="optional lab identifiers")
args = parser.parse_args()
model = load_voice(args.model_path)
demos = json.loads(Path("src/data/demos.json").read_text())
work = Path(".work/video")
work.mkdir(exist_ok=True, parents=True)
rate = 24000
fps = 24


def timestamp(n):
    ms = round(n * 1000 / rate)
    return f"{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02}.{ms % 1000:03}"


for name in args.ids or demos:
    frames = []
    captions = ["WEBVTT", ""]
    with wave.open(str(work / (name + ".wav")), "wb") as audio:
        audio.setparams((1, 2, rate, 0, "NONE", "not compressed"))
        for step in demos[name]:
            frames.append(audio.tell() // (rate // fps))
            audio.writeframes(bytes(2 * int(rate * 0.45)))
            for line in step["lines"]:
                signal, sr = model.create(line, voice="af_heart", speed=1, lang="en-us")
                assert sr == rate
                active = np.flatnonzero(np.abs(signal) > 0.002)
                signal = signal[max(0, active[0] - 1400):active[-1] + 2000]
                begin = audio.tell()
                audio.writeframes((signal.clip(-1, 1) * 31300).astype("<i2").tobytes())
                audio.writeframes(bytes(2 * int(rate * 0.22)))
                lines = textwrap.wrap(line, width=44, break_on_hyphens=False)
                if len(lines) > 2:
                    lines = textwrap.wrap(line, width=49, break_on_hyphens=False)
                captions += [timestamp(begin) + ' --> ' + timestamp(audio.tell()), *lines, ""]
            # Align each chapter to a video frame.
            padding = rate // 2
            padding += (-(audio.tell() + padding)) % (rate // fps)
            audio.writeframes(bytes(2 * padding))
        frames.append(audio.tell() // (rate // fps))
    (work / (name + ".json")).write_text(json.dumps({"fps": fps, "frames": frames, "steps": demos[name]}))
    (work / (name + ".vtt")).write_text("\n".join(captions) + "\n")
    print(name, str(round(frames[-1] / fps, 1)) + " seconds", flush=True)
