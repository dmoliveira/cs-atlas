"""Make small vector QR paths with a four-module quiet zone for the printed volumes."""
import json
import sys

from reportlab.graphics.barcode.qr import QrCodeWidget


def encode(url):
    qr = QrCodeWidget(url, barLevel="M").qr
    qr.make()
    length = qr.getModuleCount()
    path = []
    for y in range(length):
        start = None
        for x in range(length + 1):
            if x < length and qr.isDark(y, x):
                if start is None:
                    start = x
            elif start is not None:
                path.append(f"M{4 + start} {4 + y}h{x - start}v1h{start - x}z")
                start = None
    return [length + 8, "".join(path)]


json.dump({url: encode(url) for url in json.load(sys.stdin)}, sys.stdout)
