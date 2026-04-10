from pypdf import PdfReader
from pathlib import Path
import json

# Read Resume PDF

try:
    reader = PdfReader("data/resume.pdf")
    resume = ""
    for page in reader.pages:
        text = page.extract_text()
        if text:
            resume += text
except FileNotFoundError:
    resume = "Resume profile not available"

# Read other data files
with open("data/summary.txt", "r", encoding="utf-8") as f:
    summary = f.read()

with open("data/style.txt", "r", encoding="utf-8") as f:
    style = f.read()

with open("data/facts.json", "r", encoding="utf-8") as f:
    facts = json.load(f)
