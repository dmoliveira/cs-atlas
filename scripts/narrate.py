"""Generate original spoken introductions. Pass model directory and optional year."""
from pathlib import Path
import json
import subprocess
import sys
from kokoro_onnx import Kokoro

root = Path(sys.argv[1])
model = Kokoro(str(root / 'kokoro-v1.0.int8.onnx'), str(root / 'voices-v1.0.bin'))
out = Path('public/audio')
out.mkdir(exist_ok=True, parents=True)
for path in sorted(Path('src/data').glob('year' + (sys.argv[2] if len(sys.argv) > 2 else '*') + '.json')):
    for course in json.loads(path.read_text()):
        for lesson in course['lessons']:
            signal, rate = model.create(lesson['idea'], voice='af_heart', speed=1, lang='en-us')
            target = out / (lesson['slug'] + '.mp3')
            subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(rate),
                            '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '64k', str(target)],
                           input=signal.astype('<f4').tobytes(), check=True)
            print(target, round(len(signal)/rate, 1), flush=True)
