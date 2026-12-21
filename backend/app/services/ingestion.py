from hashlib import sha256
from io import BytesIO
from pypdf import PdfReader
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from ..models import Lecture, Chunk
from ..providers.embeddings import get_embedder
from ..repositories.study import StudyRepository


def split_page(text: str, size: int = 900, overlap: int = 120) -> list[str]:
    text = " ".join(text.split())
    if not text:
        return []
    return [text[start:start + size] for start in range(0, len(text), size - overlap)
            if start == 0 or start + overlap < len(text)]


def ingest(session: Session, space_id: str, name: str, data: bytes, provider: str) -> Lecture:
    repo = StudyRepository(session)
    fingerprint = sha256(data).hexdigest()
    existing = repo.duplicate(space_id, fingerprint, provider)
    if existing:
        return existing
    reader = PdfReader(BytesIO(data))
    pages = [{"number": i + 1, "title": f"Page {i + 1}", "text": page.extract_text() or ""}
             for i, page in enumerate(reader.pages)]
    pieces = [(p["number"], text) for p in pages for text in split_page(p["text"])]
    if not pieces:
        raise ValueError("The PDF has no extractable text")
    vectors = get_embedder(provider).passages([text for _, text in pieces])
    lecture = Lecture(space_id=space_id, name=name, fingerprint=fingerprint,
                      embedding_provider=provider, pages=pages, file_data=data)
    session.add(lecture)
    session.flush()
    session.add_all(Chunk(lecture_id=lecture.id, page=page, text=text, embedding=vector)
                    for (page, text), vector in zip(pieces, vectors, strict=True))
    try:
        session.commit()
    except IntegrityError:
        session.rollback()
        existing = repo.duplicate(space_id, fingerprint, provider)
        if existing:
            return existing
        raise
    return lecture
