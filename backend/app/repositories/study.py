from sqlalchemy import select
from sqlalchemy.orm import Session
from ..models import Space, Lecture, Chunk, Quiz, Review


class StudyRepository:
    def __init__(self, session: Session):
        self.session = session

    def space(self, space_id: str) -> Space | None:
        return self.session.get(Space, space_id)

    def lecture(self, space_id: str, lecture_id: str) -> Lecture | None:
        return self.session.scalar(select(Lecture).where(
            Lecture.id == lecture_id, Lecture.space_id == space_id))

    def lectures(self, space_id: str) -> list[Lecture]:
        return list(self.session.scalars(select(Lecture).where(
            Lecture.space_id == space_id).order_by(Lecture.created_at.desc())))

    def duplicate(self, space_id: str, fingerprint: str, provider: str) -> Lecture | None:
        return self.session.scalar(select(Lecture).where(
            Lecture.space_id == space_id, Lecture.fingerprint == fingerprint,
            Lecture.embedding_provider == provider))

    def chunks(self, lecture_id: str) -> list[Chunk]:
        return list(self.session.scalars(select(Chunk).where(Chunk.lecture_id == lecture_id)))

    def quiz(self, space_id: str, quiz_id: str) -> Quiz | None:
        return self.session.scalar(select(Quiz).where(Quiz.id == quiz_id, Quiz.space_id == space_id))

    def reviews(self, space_id: str) -> list[Review]:
        return list(self.session.scalars(select(Review).where(
            Review.space_id == space_id).order_by(Review.reviewed_at)))

    def answer(self, quiz_id: str, index: int) -> Review | None:
        return self.session.scalar(select(Review).where(
            Review.quiz_id == quiz_id, Review.question_index == index))
