"""Render the exact introductory text of chosen lessons with a local Kokoro model."""
import argparse
import json
from pathlib import Path
import subprocess
from speech import load_voice

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("model_path", type=Path)
parser.add_argument("year", nargs="?", choices="1234")
parser.add_argument("--missing", action="store_true", help="skip previously rendered lessons")
parser.add_argument("--only", nargs="+", help="render specific lesson slugs")
args = parser.parse_args()
root = args.model_path
model = load_voice(root)
out = Path("public/audio")
out.mkdir(exist_ok=True, parents=True)
for path in sorted(Path("src/data").glob("year" + (args.year or "*") + ".json")):
    for course in json.loads(path.read_text()):
        for lesson in course["lessons"]:
            slug = lesson["slug"]
            target = out / (slug + ".mp3")
            if (args.missing and target.is_file()) or (args.only and slug not in args.only):
                continue
            signal, rate = model.create(lesson["idea"], voice="af_heart", speed=1, lang="en-us")
            subprocess.run([
                "ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(rate),
                "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "64k", str(target)
            ], input=signal.astype("<f4").tobytes(), check=True)
            print(target, round(len(signal) / rate, 1), flush=True)
