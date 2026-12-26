"""Validate physical pages, answer keys, hyperlink targets and all 144 printed QR codes."""
import json
import re
from io import BytesIO
from pathlib import Path
from subprocess import check_output
from unicodedata import normalize

from PIL import Image
from pypdf import PdfReader
import zxingcpp


def clean(s):
    # Match the words going into a sheet, even when they cross a printed line.
    return re.sub(r"[\s`*]+", "", normalize("NFKC", str(s)))


def printed_code(path, n):
    buf = check_output(["pdftoppm", "-singlefile", "-png", "-r", "144",
                        "-f", str(n), "-l", str(n), str(path)])
    with Image.open(BytesIO(buf)) as page:
        return [code.text for code in zxingcpp.read_barcodes(page)]


def check_volume(year):
    data = json.loads(check_output(["node", "--input-type=module", "-e",
        "import {volume} from './scripts/books/data.js'; console.log(JSON.stringify(volume(" + str(year) + ")))"]))
    path = Path(f"public/output/pdf/cs-atlas-year-{year}.pdf")
    pdf = PdfReader(path)
    assert len(pdf.pages) == 192 and pdf.outline
    pages = check_output(["pdftotext", "-raw", str(path), "-"]).decode().split("\f")
    assert len(pages) == 193 and not pages[-1].strip()
    pages = [None] + [clean(s) for s in pages[:-1]]
    assert clean(data["name"]) in pages[1]
    assert all("\ufffd" not in page for page in pages[1:])
    online = "https://dmoliveira.github.io/cs-atlas/#/"
    targets = {k: pdf.get_destination_page_number(v) + 1 for k, v in pdf.named_destinations.items()}
    for key, n in targets.items():
        assert key == f"/page-{n}", (key, n)
    urls, refs = [], []
    for n, page in enumerate(pdf.pages, 1):
        assert abs(float(page.mediabox.width) - 595) < 1
        assert abs(float(page.mediabox.height) - 842) < 1
        if n > 1:
            assert pages[n].endswith(f"{n:03}"), (year, n, pages[n][-15:])
        urls.append(set())
        refs.append(set())
        for annotation in page.get("/Annots", []):
            link = annotation.get_object()
            if link["/Subtype"] == "/Link":
                if "/Dest" in link:
                    refs[-1].add(targets[link["/Dest"]])
                else:
                    uri = link["/A"]["/URI"]
                    assert uri.startswith("https://") and "edition.invalid" not in uri, uri
                    urls[-1].add(uri)

    def contains(n, *values):
        for value in values:
            assert clean(value) in pages[n], (year, n, str(value)[:130])

    def blocks(n, items):
        for b in items:
            if isinstance(b, str):
                contains(n, b)
            else:
                contains(n, b["code"])
                if "trial" in b:
                    contains(n, b["trial"]["prompt"], b["trial"]["sample"])

    for t in data["cases"]:
        contains(t["page"], t["title"], t["setup"], t["deliver"], t["extension"])
        for check in t["checks"]:
            contains(t["page"], check[1])
            contains(192, check[4])
    assert {78, 154, 155}.issubset(refs[1])
    qr = []
    for c in data["subjects"]:
        assert c["page"] in refs[1]
        contains(c["page"], c["name"], c["project"]["title"], c["project"]["verify"])
        for l in c["lessons"]:
            n, key, r = l["page"], l["keyPage"], l["chapter"]
            assert n in refs[c["page"]-1] and key in refs[154]
            assert key in refs[n+1] and key in refs[n+2] and n in refs[key-1]
            href = online + "lesson/" + l["slug"]
            assert href in urls[n-1]
            interactive = "method" if l.get("trial") or any(isinstance(b, dict) and "trial" in b for b in r["topics"][1]["content"]) else "reasoning"
            assert href + "?part=" + interactive in urls[n]
            assert online + "drill/" + l["slug"] in urls[n+2]
            qr.append((n, href))
            contains(n, l["title"], r["question"])
            blocks(n, r["intro"])
            for i, topic in enumerate(r["topics"]):
                contains(n+i, topic["title"])
                blocks(n+i, topic["content"])
            if l.get("trial"):
                f = l["trial"]
                contains(n+1, f["title"], f["question"], f["headline"], f["explanation"])
            w, d, h, guide = r["walk"], r["diagnosis"], r["challenge"], l["guide"]
            contains(n+2, w["title"], d["title"], *d["statements"])
            for group in [w["before"], w["after"], d["prompt"]]:
                blocks(n+2, group)
            contains(n+3, l["followUp"], l["example"])
            contains(key, l["explanation"])
            contains(n+3, h["title"], l["question"], l["task"], guide["ask"], *guide["choices"])
            blocks(n+3, h["task"])
            blocks(n+3, h["hint"])
            contains(key, l["title"], *d["feedback"], l["why"], guide["explain"], guide["walkthrough"])
            blocks(key, h["solution"])
    for n, href in qr:
        assert printed_code(path, n) == [href], (year, n, href)
    print(f"Year {year}: 192 pages, {len(qr)} QR codes, {sum(map(len,urls))} external and {sum(map(len,refs))} internal page links verified", flush=True)


for year in range(1, 5):
    check_volume(year)
