"""Render the one-page portfolio CV. Set CV_FONT_DIR to the Liberation Sans folder."""
import json
import os
import subprocess
from io import BytesIO
from pathlib import Path
from xml.sax.saxutils import escape, quoteattr

from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import Paragraph

ROOT = Path(__file__).resolve().parents[1]
data, cv = json.loads(subprocess.check_output([
    "node", "--experimental-strip-types", "--input-type=module", "-e",
    'import { portfolioData, cvData } from "./src/data/portfolio.ts";'
    'console.log(JSON.stringify([portfolioData, cvData]))',
], cwd=ROOT))
personal = data["personal"]
locations = [
    Path(os.getenv("CV_FONT_DIR", ".")),
    Path.home() / "Library/Fonts", Path("/Library/Fonts"),
    Path("/Applications/LibreOffice.app/Contents/Resources/fonts/truetype"),
    Path("/usr/share/fonts/truetype/liberation2"), Path("/usr/share/fonts/truetype/liberation"),
    Path("C:/Windows/Fonts"),
]
for weight in ("Regular", "Bold", "Italic", "BoldItalic"):
    filename = f"LiberationSans-{weight}.ttf"
    path = next((folder / filename for folder in locations if (folder / filename).is_file()), None)
    if not path:
        raise FileNotFoundError(f"Set CV_FONT_DIR to the folder containing {filename}")
    pdfmetrics.registerFont(TTFont(weight, str(path)))
pdfmetrics.registerFontFamily("Regular", normal="Regular", bold="Bold", italic="Italic", boldItalic="BoldItalic")

output = BytesIO()
page = Canvas(output, pagesize=A4, invariant=True)
page.setTitle(f'{personal["name"]} | {personal["role"]}')
page.setAuthor(personal["name"])
page.setLineWidth(.8)
width, height = A4
margin = 32
right = width - margin
y = height - margin


def link(label, href, underline=False):
    value = escape(label)
    if underline:
        value = f"<u>{value}</u>"
    return f"<link href={quoteattr(href)}>{value}</link>"


def row(value, size=9.4, leading=10.8, *, date="", center=False, bullet=False, single=False):
    """Typeset one paragraph, reserving space for a right-aligned date when present."""
    global y
    x = margin + (24 if bullet else 0)
    available = right - x
    if date:
        date = date.replace("–", "-")
        available -= pdfmetrics.stringWidth(date, "Regular", size) + 10
    style = ParagraphStyle("CV", fontName="Regular", fontSize=size, leading=leading,
                           alignment=TA_CENTER if center else 0)
    para = Paragraph(value, style)
    _, block_height = para.wrap(available, height)
    if (date or single or center) and block_height > leading + .01:
        raise ValueError(f"Row no longer fits: {value}")
    if date:
        page.setFont("Regular", size)
        page.drawRightString(right, y - size, date)
    if bullet:
        page.setFont("Regular", 8.2)
        page.drawString(margin + 11, y - size + .4, "•")
    y -= block_height
    para.drawOn(page, x, y)


def section(title):
    global y
    y -= 7
    row(f"<b>{title}</b>", 10.3, 11.6)
    page.line(margin, y - 2, right, y - 2)
    y -= 6


def bullets(lines, source=None):
    global y
    for i, line in enumerate(lines):
        value = escape(line)
        if source and i == len(lines) - 1:
            value += " " + link("Code", source, True)
        row(value, 9.35, 10.7, bullet=True)
        y -= .5


row(f'<b>{escape(personal["name"])}</b>', 24, 27, center=True)
row(escape(personal["role"]), leading=11.5, center=True)
row(" | ".join([cv["location"], link(cv["phone"], "tel:" + cv["phone"].replace(" ", "")),
                link(cv["email"], "mailto:" + cv["email"])]), leading=11.5, center=True)
row(" | ".join(link(url.removeprefix("https://").removeprefix("www.").rstrip("/"), url)
               for url in [personal["linkedin"], personal["github"], cv["website"]]),
    leading=11.5, center=True)

section("EDUCATION")
degree = data["education"][0]
row(f'<b>{escape(degree["institution"])}</b>', date=degree["period"])
row(escape(cv["education"] + " | " + degree["location"]))
y -= 5
row("<b>Technical Skills:</b> " + escape(" | ".join(cv["technicalSkills"])), 9.1, 10.4)
ai = next(group for group in data["skillGroups"] if group["title"] == "AI & automation")
row("<b>AI &amp; Automation:</b> " + escape(" | ".join(ai["skills"])), 9.1, 10.4)

section("WORK EXPERIENCE")
for role in cv["roles"]:
    job = next(item for item in data["experience"]
               if item["company"] == role["company"] and item["startDate"] == role["start"])
    employer = escape(role.get("employer", job["company"]))
    location = " | " + escape(role["location"]) if role.get("location") else ""
    row(f"<b>{employer}</b>{location}", single=True)
    row(escape(role["title"]), date=job["period"])
    bullets(role["bullets"])
    if job.get("clients"):
        clients = ", ".join(link(c["name"], c["instagram"], True) for c in job["clients"])
        row("Selected clients: " + clients + ".", 9.35, 10.7, bullet=True)
        y -= .5
    y -= 3

section("OPEN SOURCE CONTRIBUTIONS")
project = data["contributions"][0]
work = cv["contribution"]
row(f'<b>{link(project["project"], project["repository"])}</b> {escape(work["detail"])}', date=work["period"])
row(f'<i>{escape(work["stack"])}</i>', 9.1, 10.6)
bullets(work["bullets"])

section("PROJECTS")
projects = {item["slug"]: item for item in data["projects"]}
for item in cv["projects"]:
    slug = item["slug"]
    project = projects.get(slug)
    url = cv["website"] + ("projects/" + slug if project else "#ask-rrezon")
    row(f'<b>{link(item["name"], url)}</b>', date=item["period"])
    stack = f'<i>{escape(item["stack"])}</i>'
    stack += " | " + link("Live", project["link"] if project else url, True)
    row(stack, leading=11.2, single=True)
    bullets(item["bullets"], project["github"] if slug == "hireon" else None)
    y -= 3

section("ADDITIONAL")
for fields in [
    [("Microsoft Azure", "azure"), ("Training", "training")],
    [("Languages", "languages")],
    [("Degree recognition", "recognition"), ("Availability", "availability")],
]:
    row(" | ".join(f"<b>{label}:</b> {escape(cv[key])}" for label, key in fields), 8.95, 10.2)

if y < margin:
    raise ValueError(f"CV exceeds the bottom margin by {margin - y:.1f} pt")
page.showPage()
page.save()
(ROOT / "public/Rrezon_Curraj_CV.pdf").write_bytes(output.getvalue())
print(f"Bottom margin: {y:.1f} pt")
