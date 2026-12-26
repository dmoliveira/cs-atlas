"""Check the public workbook, including printed codes and text field appearances."""
import json
from collections import Counter
from io import BytesIO
from pathlib import Path
from subprocess import check_output

from PIL import Image
from pypdf import PdfReader, PdfWriter
import zxingcpp


def render(pdf, n):
    data = check_output([
        "pdftoppm", "-png", "-singlefile", "-r", "144", "-f", str(n), "-l", str(n), str(pdf)
    ])
    return Image.open(BytesIO(data))


def without_spaces(text):
    return "".join(text.replace("–", "-").split())


def verify():
    pages = json.loads(check_output(["node", "scripts/workbook-data.js"]))
    public = Path("public/workbook.pdf")
    source = PdfReader(public)
    assert len(source.pages) == len(pages) == 24
    assert len(source.get_fields()) == 7 * len(pages)
    filled = PdfWriter(clone_from=source)
    expected = {}
    for index, (page, lesson) in enumerate(zip(source.pages, pages), 1):
        prefix = f'{lesson["path"]}_{lesson["year"]}_'
        text = without_spaces(page.extract_text())
        for key in ["title", "context", "experiment", "question", "extend", "goal", "lab"]:
            assert without_spaces(lesson[key]) in text, (index, key)
        urls = [a[1] for a in lesson["lessons"]] + [lesson["url"], lesson["url"], lesson["labUrl"]]
        annotations = [ref.get_object() for ref in page["/Annots"]]
        links = [obj["/A"]["/URI"] for obj in annotations if obj["/Subtype"] == "/Link"]
        assert Counter(urls) == Counter(links), index
        widget_names = set()
        answers = {
            prefix + "name": "Test Reader", prefix + "date": "2026-01-15",
            prefix + "read_1": "/Yes", prefix + "read_2": "/Yes",
            prefix + "predict": "I expect a change after the fourth reading.",
            prefix + "observe": "First run: 2.0\nSecond run: 2.3",
            prefix + "evidence": "One change at a time.",
        }
        for obj in annotations:
            if obj["/Subtype"] != "/Widget":
                continue
            name = obj["/T"]
            widget_names.add(name)
            assert obj.get("/TU") and "/N" in obj["/AP"]
            if obj["/FT"] == "/Btn":
                assert obj["/V"] == obj["/AS"] == "/Off"
                assert "/Yes" in obj["/AP"]["/N"]
            else:
                assert not obj.get("/V")
        assert widget_names == set(answers)
        filled.update_page_form_field_values(filled.pages[index-1], answers, auto_regenerate=False)
        expected.update(answers)
        codes = zxingcpp.read_barcodes(render(public, index))
        assert [c.text for c in codes] == [lesson["url"]], index
        print("Checked page", index, lesson["title"], flush=True)
    data = BytesIO()
    filled.write(data)
    data.seek(0)
    result = PdfReader(data)
    fields = result.get_fields()
    assert {name: f["/V"] for name, f in fields.items()} == expected
    for p in result.pages:
        for ref in p["/Annots"]:
            obj = ref.get_object()
            if obj["/Subtype"] != "/Widget":
                continue
            assert obj["/V"] == expected[obj["/T"]]
            normal = obj["/AP"]["/N"]
            if obj["/FT"] == "/Btn":
                assert obj["/AS"] == "/Yes" and normal["/Yes"].get_object().get_data()
            else:
                assert b"Tj" in normal.get_data()
    print("24 QR codes, 120 links and 168 form entries passed")


if __name__ == "__main__":
    verify()
