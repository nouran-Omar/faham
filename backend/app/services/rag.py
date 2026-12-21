from sqlalchemy import cast, select
from sqlalchemy.orm import Session
from pgvector.sqlalchemy import Vector
from ..config import Settings
from ..models import Chunk, Lecture
from ..providers.embeddings import get_embedder
from ..providers.llm import get_answer_provider
from ..repositories.study import StudyRepository


def retrieve(session: Session, lecture: Lecture, question: str, limit: int = 4) -> list[dict]:
    vector = get_embedder(lecture.embedding_provider).query(question)
    if session.bind and session.bind.dialect.name == "postgresql":
        distance = cast(Chunk.embedding, Vector(768)).cosine_distance(vector)
        rows = session.execute(select(Chunk, distance.label("distance"))
                               .where(Chunk.lecture_id == lecture.id)
                               .order_by(distance).limit(limit)).all()
        ranked = [(chunk, 1 - float(dist)) for chunk, dist in rows]
    else:
        chunks = StudyRepository(session).chunks(lecture.id)
        ranked = sorted(((c, sum(a * b for a, b in zip(c.embedding, vector, strict=True)))
                         for c in chunks), key=lambda item: item[1], reverse=True)[:limit]
    threshold = 0.08 if lecture.embedding_provider == "hash" else 0.70
    return [{"page": c.page, "text": c.text, "score": round(score, 4)}
            for c, score in ranked if score >= threshold]


def answer(session: Session, lecture: Lecture, question: str, locale: str, tone: str, settings: Settings) -> dict:
    passages = retrieve(session, lecture, question)
    if not passages:
        return {"answer": "", "sources": [], "mode": "no_match"}
    provider = get_answer_provider(settings)
    text = provider.answer(question, passages, locale, tone)
    sources = passages[:1] if settings.llm_provider == "extractive" else passages
    return {"answer": text, "sources": sources, "mode": settings.llm_provider}
