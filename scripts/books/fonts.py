"""Use static weights to embed searchable TrueType subsets instead of repeated vector glyphs."""
from base64 import b64encode
from io import BytesIO
import json

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont


def instance(subset, weight):
    src = TTFont(f"node_modules/@fontsource-variable/dm-sans/files/dm-sans-{subset}-wght-normal.woff2")
    font = instantiateVariableFont(src, {"wght": weight}, inplace=True)
    for entry in font["name"].names:
        if entry.nameID == 6:
            entry.string = f"DMSans-{weight}-{subset}".encode(entry.getEncoding())
    font.flavor = None
    out = BytesIO()
    font.save(out)
    return b64encode(out.getvalue()).decode("ascii")


print(json.dumps([[weight, instance(subset, weight)]
                  for subset in ("extra", "latin-ext", "latin")
                  for weight in (400, 650, 800)]))
