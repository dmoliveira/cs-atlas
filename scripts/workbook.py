"""Build the printable and fillable workbook from the public guided paths."""
import json
from io import BytesIO
from pathlib import Path
from subprocess import check_output

from fontTools.ttLib import TTFont as Font
from fontTools.varLib.instancer import instantiateVariableFont
from pypdf import PdfReader, PdfWriter
from reportlab.graphics import renderPDF
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing
from reportlab.lib.colors import HexColor, white
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

DESTINATION = Path("public/workbook.pdf")
PAGES = json.loads(check_output(["node", "scripts/workbook-data.js"]))
PALETTE = ["04756E", "6134BC", "1256B0", "AB284F", "A34A0C", "5242B4"]
W, H = A4
LEFT, RIGHT = 36, W - 36
WIDTH = RIGHT - LEFT
INK, BODY, MUTED, PURPLE, EDGE = "19192F", "353750", "565975", "5531BF", "C9CDDF"
SHEET = ImageReader("public/art/paths.webp")
BRAND = ImageReader("public/icon-192.png")


def register(name, family, weight):
    # Pin the same locally installed variable fonts as the browser, at print weights.
    raw = Font(f"node_modules/@fontsource-variable/{family}/files/{family}-latin-wght-normal.woff2")
    font = instantiateVariableFont(raw, {"wght": weight}, inplace=True)
    # Named instances must have unique PostScript names or ReportLab may reuse a weight.
    for entry in font["name"].names:
        if entry.nameID == 6:
            entry.string = ("Atlas" + name).encode(entry.getEncoding())
    font.flavor = None
    data = BytesIO()
    font.save(data)
    data.seek(0)
    pdfmetrics.registerFont(TTFont(name, data))


def color(hex_value):
    return HexColor("#" + hex_value)


def text(pdf, x, top, value, face="Body", size=11, ink=BODY, right=False):
    pdf.setFont(face, size)
    pdf.setFillColor(color(ink))
    method = pdf.drawRightString if right else pdf.drawString
    method(x, H - top, value)


def line(pdf, x1, top, x2, ink=EDGE, weight=0.65):
    pdf.setLineWidth(weight)
    pdf.setStrokeColor(color(ink))
    pdf.line(x1, H - top, x2, H - top)


def link(pdf, url, x, top, width, height):
    pdf.linkURL(url, (x, H - top - height, x + width, H - top), relative=0, thickness=0)


def paragraph(pdf, top, value, size=10.9, leading=14.8, width=WIDTH, face="Body", ink=BODY):
    row = ""
    for word in value.replace("–", "-").split():
        candidate = (row + " " + word).strip()
        if pdfmetrics.stringWidth(candidate, face, size) > width:
            text(pdf, LEFT, top, row, face, size, ink)
            top += leading
            row = word
        else:
            row = candidate
    text(pdf, LEFT, top, row, face, size, ink)
    return top


def art(pdf, tile):
    # Clip just one square from the same sprite sheet used on the website.
    side = 88
    x, y = RIGHT - side, H - 153
    pdf.saveState()
    bounds = pdf.beginPath()
    bounds.rect(x, y, side, side)
    pdf.clipPath(bounds, stroke=0, fill=0)
    pdf.drawImage(SHEET, x - (tile % 3) * side, y - (1 - tile // 3) * side, side * 3, side * 2)
    pdf.restoreState()


def heading(pdf, y, index, title, accent):
    pdf.setFillColor(color(accent))
    pdf.roundRect(LEFT, H - y - 5, 22, 20, 5, fill=1, stroke=0)
    text(pdf, LEFT + 5.3, y - 1.3, f"{index:02}", "Strong", 9.1, "FFFFFF")
    text(pdf, LEFT + 31, y, title, "Head", 14, INK)


def field(pdf, name, hint, top, bottom, x=LEFT, width=WIDTH, pattern="rules"):
    height = bottom - top
    if pattern == "name":
        line(pdf, x, bottom, x + width)
    else:
        assert height >= 38, (name, height)
        pdf.setStrokeColor(color(EDGE))
        pdf.setLineWidth(0.7)
        pdf.roundRect(x, H - bottom, width, height, 6, stroke=1, fill=0)
        if pattern == "grid":
            pdf.setStrokeColor(color("DADDEC"))
            pdf.setLineWidth(0.35)
            for k in range(12, int(width - 5), 12):
                pdf.line(x + k, H - top - 6, x + k, H - bottom + 6)
            for k in range(12, int(height - 5), 12):
                line(pdf, x + 6, top + k, x + width - 6, "DADDEC", 0.35)
        else:
            for k in range(20, int(height - 8), 20):
                line(pdf, x + 10, top + k, x + width - 10, "D4D7E7", 0.5)
    pdf.acroForm.textfield(
        name=name, tooltip=hint, x=x+3, y=H-bottom+2, width=width-6, height=height-4,
        fontName="Helvetica", fontSize=10, fillColor=white, borderWidth=0, textColor=color(INK),
        fieldFlags="" if pattern == "name" else "multiline",
        maxlen=32 if pattern == "name" else 900,
    )


def footer(pdf, item, accent):
    line(pdf, LEFT, 733, RIGHT)
    text(pdf, LEFT, 754, "FINAL PROJECT", "Strong", 9, accent)
    end = paragraph(pdf, 771, item["goal"], 9.6, 12.7, WIDTH-92)
    assert end < 800
    url = item["url"]
    text(pdf, LEFT, 811, "Open this stage", "Strong", 9.1, PURPLE)
    text(pdf, LEFT+82, 811, url.removeprefix("https://"), "Body", 9.1, MUTED)
    link(pdf, url, LEFT, 798, WIDTH-92, 17)
    side = 75
    code = QrCodeWidget(url, barWidth=side, barHeight=side, barLevel="M", barBorder=4)
    drawing = Drawing(side, side)
    drawing.add(code)
    renderPDF.draw(drawing, pdf, RIGHT-side+2, H-814)
    link(pdf, url, RIGHT-side, 739, side, side)


def draw_page(pdf, page, item):
    accent = PALETTE[item["art"]]
    prefix = f'{item["path"]}_{item["year"]}_'
    entry = "stage_" + str(page)
    pdf.bookmarkPage(entry)
    if item["year"] == 1:
        pdf.addOutlineEntry(item["project"], entry, level=0)
    pdf.addOutlineEntry(item["title"], entry, level=1)
    pdf.drawImage(BRAND, LEFT, H-48, 22, 22, mask="auto")
    text(pdf, LEFT+28, 42, "CS Atlas", "Head", 13, INK)
    text(pdf, 166, 42, "Name", "Strong", 9, MUTED)
    field(pdf, prefix + "name", "Name", 25, 46, 197, 136, "name")
    text(pdf, 352, 42, "Date", "Strong", 9, MUTED)
    field(pdf, prefix + "date", "Date", 25, 46, 378, 78, "name")
    text(pdf, RIGHT, 42, f"PAGE   {page:02} / {len(PAGES)}", "Strong", 9, MUTED, right=True)
    line(pdf, LEFT, 62, RIGHT)

    art(pdf, item["art"])
    text(pdf, LEFT, 87, item["project"].upper() + "   /   STAGE " + str(item["year"]) + " OF 4", "Strong", 9.2, accent)
    text(pdf, LEFT, 118, item["title"], "Head", 23.8, INK)
    assert pdfmetrics.stringWidth(item["title"], "Head", 23.8) < WIDTH-91
    text(pdf, LEFT, 139, f'Year {item["year"]}   /   {item["course"]}', "Body", 10.5, MUTED)

    pdf.setFillColor(color("F3F2FC"))
    pdf.roundRect(LEFT, H-188, WIDTH, 31, 6, stroke=0, fill=1)
    text(pdf, LEFT+11, 176, "READ", "Strong", 8.4, PURPLE)
    for k, (title, url) in enumerate(item["lessons"]):
        x = LEFT + 58 + k*230
        size = min(10, 205 / pdfmetrics.stringWidth(title, "Strong", 1))
        assert size > 8
        pdf.acroForm.checkbox(
            name=prefix+f"read_{k+1}", tooltip="Read " + title, x=x, y=H-178, size=11,
            borderWidth=0.75, borderColor=color("8582A6"), fillColor=white,
            textColor=color(PURPLE), buttonStyle="check", fieldFlags="", checked=False,
        )
        text(pdf, x+15, 176, title, "Strong", size, PURPLE)
        link(pdf, url, x+13, 160, 209, 25)

    heading(pdf, 218, 1, "Make a prediction", accent)
    end = paragraph(pdf, 241, item["context"])
    end = paragraph(pdf, end+21, item["question"], 11.1, 14.8, face="Strong", ink=INK)
    field(pdf, prefix+"predict", "My prediction and calculation", end+10, 375)

    heading(pdf, 406, 2, "Run the experiment", accent)
    text(pdf, RIGHT, 405, "Open lab   /   "+item["lab"], "Strong", 9.5, PURPLE, right=True)
    link(pdf, item["labUrl"], RIGHT-218, 389, 218, 23)
    end = paragraph(pdf, 429, item["experiment"])
    field(pdf, prefix+"observe", "Observations, measurements or sketch", end+10, 563, pattern="grid")

    heading(pdf, 595, 3, "Take it further", accent)
    end = paragraph(pdf, 618, item["extend"])
    field(pdf, prefix+"evidence", "Follow-up experiment and evidence", end+10, 713)
    footer(pdf, item, accent)
    pdf.showPage()


def build():
    register("Body", "dm-sans", 450)
    register("Strong", "dm-sans", 700)
    register("Head", "manrope", 800)
    raw = BytesIO()
    pdf = Canvas(raw, pagesize=A4, invariant=1, pageCompression=1)
    pdf.setTitle("CS Atlas | Guided Projects Workbook")
    pdf.setAuthor("CS Atlas")
    pdf.setCreator("CS Atlas | Guided paths")
    pdf.setSubject("Six computer science and engineering paths with 24 experiments")
    for page, item in enumerate(PAGES, 1):
        draw_page(pdf, page, item)
    pdf.save()

    raw.seek(0)
    out = PdfWriter(clone_from=PdfReader(raw))
    for page in out.pages:
        for ref in page["/Annots"]:
            field_obj = ref.get_object()
            if field_obj.get("/FT") != "/Tx":
                continue
            # Blank fields are transparent so writing lines stay visible on paper.
            # Keep the form itself, its font resources and editable text appearance.
            field_obj["/MK"].pop("/BG", None)
            normal = field_obj["/AP"]["/N"]
            normal.set_data(b"/Tx BMC q BT /Helv 10 Tf 0 g 3 4 Td () Tj ET Q EMC\n")
    # Avoid a synthetic timestamp and keep generated copies deterministic.
    out.metadata = {k: v for k, v in out.metadata.items() if k not in ("/CreationDate", "/ModDate")}
    out.compress_identical_objects()
    out.write(DESTINATION)
    print(f"Wrote {len(PAGES)} pages to {DESTINATION}")


if __name__ == "__main__":
    build()
