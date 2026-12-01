from dataclasses import dataclass
import re
from typing import List


SECTION_HEADING_RE = re.compile(r"^(?:Article|Section|Rule|Clause)\s+[0-9A-Za-z\-]+", re.I | re.M)


@dataclass
class TextChunk:
    content: str
    page_reference: str
    section_reference: str


def chunk_legal_text(
    text: str,
    *,
    page_reference: str = "1",
    default_section: str = "General Provision",
    max_chars: int = 900,
    overlap: int = 120,
) -> List[TextChunk]:
    clean = (text or "").strip()
    if not clean:
        return []

    paragraphs = [p.strip() for p in re.split(r"\n{2,}", clean) if p.strip()]
    chunks: List[TextChunk] = []
    current_section = default_section
    buf = ""

    for para in paragraphs:
        heading_match = SECTION_HEADING_RE.match(para)
        if heading_match:
            if buf:
                chunks.append(TextChunk(content=buf.strip(), page_reference=page_reference, section_reference=current_section))
                buf = ""
            current_section = heading_match.group(0)

        if len(buf) + len(para) + 2 <= max_chars:
            buf = f"{buf}\n\n{para}".strip()
        else:
            if buf:
                chunks.append(TextChunk(content=buf.strip(), page_reference=page_reference, section_reference=current_section))
                tail = buf[-overlap:] if overlap > 0 and len(buf) > overlap else ""
                buf = f"{tail}\n{para}".strip() if tail else para
            else:
                chunks.append(TextChunk(content=para[:max_chars], page_reference=page_reference, section_reference=current_section))
                buf = para[max_chars - overlap :] if len(para) > max_chars else ""

    if buf:
        chunks.append(TextChunk(content=buf.strip(), page_reference=page_reference, section_reference=current_section))
    return chunks
