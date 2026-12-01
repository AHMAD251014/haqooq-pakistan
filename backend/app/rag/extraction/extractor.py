from dataclasses import dataclass
import json
from pathlib import Path
from typing import List


@dataclass
class ExtractedPage:
    page_number: str
    text: str


def extract_document_pages(file_path: str) -> List[ExtractedPage]:
    path = Path(file_path)
    ext = path.suffix.lower()

    if ext == ".txt":
        return [ExtractedPage(page_number="1", text=path.read_text(encoding="utf-8", errors="replace"))]

    if ext == ".json":
        data = json.loads(path.read_text(encoding="utf-8"))
        if isinstance(data, list):
            return [
                ExtractedPage(page_number=str(item.get("page", idx + 1)), text=str(item.get("text", "")))
                for idx, item in enumerate(data)
            ]
        return [ExtractedPage(page_number="1", text=json.dumps(data, ensure_ascii=False))]

    if ext == ".html":
        from bs4 import BeautifulSoup  # type: ignore

        soup = BeautifulSoup(path.read_text(encoding="utf-8", errors="replace"), "html.parser")
        for tag in soup(["script", "style"]):
            tag.decompose()
        return [ExtractedPage(page_number="1", text=soup.get_text(separator="\n", strip=True))]

    if ext == ".pdf":
        from pypdf import PdfReader  # type: ignore

        reader = PdfReader(str(path))
        pages: List[ExtractedPage] = []
        for idx, page in enumerate(reader.pages):
            txt = (page.extract_text() or "").strip()
            if txt:
                pages.append(ExtractedPage(page_number=str(idx + 1), text=txt))
        return pages

    if ext == ".docx":
        from docx import Document  # type: ignore

        doc = Document(str(path))
        text = "\n".join(p.text for p in doc.paragraphs if p.text.strip())
        return [ExtractedPage(page_number="1", text=text)]

    raise ValueError(f"Unsupported legal source file format: {ext}")
