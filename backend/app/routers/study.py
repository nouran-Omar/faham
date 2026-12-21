from typing import Annotated
from fastapi import APIRouter, Depends, HTTPException, Response, UploadFile
from pypdf.errors import PdfReadError
from sqlalchemy.orm import Session
from ..config import get_settings
from ..db import get_session
from ..models import Space, Lecture, Quiz
from ..repositories.study import StudyRepository
from ..schemas import SpaceInput, QuestionInput, QuizInput, AnswerInput
from ..services import ingestion, memory, quizzes, rag

router = APIRouter()
Db = Annotated[Session, Depends(get_session)]


def require_space(db: Session, space_id: str) -> Space:
    space = StudyRepository(db).space(space_id)
    if not space:
        raise HTTPException(404, "Study space not found")
    return space


def require_lecture(db: Session, space_id: str, lecture_id: str) -> Lecture:
    require_space(db, space_id)
    lecture = StudyRepository(db).lecture(space_id, lecture_id)
    if not lecture:
        raise HTTPException(404, "Lecture not found")
    return lecture


def space_view(space: Space) -> dict:
    return {"id": space.id, "name": space.name, "locale": space.locale,
            "daily_goal": space.daily_goal, "bookmarks": space.bookmarks}


def lecture_view(lecture: Lecture) -> dict:
    return {"id": lecture.id, "name": lecture.name, "pages": lecture.pages,
            "embedding_provider": lecture.embedding_provider,
            "created_at": lecture.created_at.isoformat() + "Z"}


def quiz_view(quiz: Quiz) -> dict:
    return {"id": quiz.id, "lecture_id": quiz.lecture_id, "questions": quiz.questions}


@router.get("/health")
def health():
    return {"status": "ok"}


@router.post("/spaces", status_code=201)
def create_space(data: SpaceInput, db: Db):
    space = Space(**data.model_dump())
    db.add(space)
    db.commit()
    return space_view(space)


@router.get("/spaces/{space_id}")
def get_space(space_id: str, db: Db):
    return space_view(require_space(db, space_id))


@router.put("/spaces/{space_id}")
def update_space(space_id: str, data: SpaceInput, db: Db):
    space = require_space(db, space_id)
    for key, value in data.model_dump().items():
        setattr(space, key, value)
    db.commit()
    return space_view(space)


@router.get("/spaces/{space_id}/dashboard")
def get_dashboard(space_id: str, db: Db):
    require_space(db, space_id)
    return memory.dashboard(db, space_id, get_settings())


@router.get("/spaces/{space_id}/lectures")
def list_lectures(space_id: str, db: Db):
    require_space(db, space_id)
    return [lecture_view(l) for l in StudyRepository(db).lectures(space_id)]


@router.post("/spaces/{space_id}/lectures", status_code=201)
def upload_lecture(space_id: str, file: UploadFile, db: Db):
    require_space(db, space_id)
    data = file.file.read()
    try:
        lecture = ingestion.ingest(db, space_id, file.filename or "Lecture.pdf", data,
                                   get_settings().embedding_provider)
    except (PdfReadError, ValueError) as exc:
        db.rollback()
        raise HTTPException(422, str(exc)) from exc
    return lecture_view(lecture)


@router.get("/spaces/{space_id}/lectures/{lecture_id}")
def get_lecture(space_id: str, lecture_id: str, db: Db):
    return lecture_view(require_lecture(db, space_id, lecture_id))


@router.get("/spaces/{space_id}/lectures/{lecture_id}/file")
def lecture_file(space_id: str, lecture_id: str, db: Db):
    lecture = require_lecture(db, space_id, lecture_id)
    return Response(content=lecture.file_data, media_type="application/pdf")


@router.post("/spaces/{space_id}/lectures/{lecture_id}/questions")
def ask_question(space_id: str, lecture_id: str, data: QuestionInput, db: Db):
    lecture = require_lecture(db, space_id, lecture_id)
    return rag.answer(db, lecture, data.question, data.locale, data.tone, get_settings())


@router.post("/spaces/{space_id}/lectures/{lecture_id}/quizzes", status_code=201)
def new_quiz(space_id: str, lecture_id: str, data: QuizInput, db: Db):
    lecture = require_lecture(db, space_id, lecture_id)
    return quiz_view(quizzes.create_quiz(db, lecture, data.page, data.locale))


def require_quiz(db: Session, space_id: str, quiz_id: str) -> Quiz:
    require_space(db, space_id)
    quiz = StudyRepository(db).quiz(space_id, quiz_id)
    if not quiz:
        raise HTTPException(404, "Quiz not found")
    return quiz


@router.get("/spaces/{space_id}/quizzes/{quiz_id}")
def get_quiz(space_id: str, quiz_id: str, db: Db):
    return quiz_view(require_quiz(db, space_id, quiz_id))


@router.post("/spaces/{space_id}/quizzes/{quiz_id}/answers")
def submit_answer(space_id: str, quiz_id: str, data: AnswerInput, db: Db):
    quiz = require_quiz(db, space_id, quiz_id)
    try:
        return quizzes.answer_quiz(db, quiz, data.question_index, data.choice)
    except ValueError as exc:
        raise HTTPException(422, str(exc)) from exc


@router.post("/spaces/{space_id}/lectures/{lecture_id}/bookmarks/{page}")
def toggle_bookmark(space_id: str, lecture_id: str, page: int, db: Db):
    space = require_space(db, space_id)
    lecture = require_lecture(db, space_id, lecture_id)
    if page < 1 or page > len(lecture.pages):
        raise HTTPException(404, "Page not found")
    bookmark = {"lecture_id": lecture_id, "page": page}
    current = list(space.bookmarks)
    if bookmark in current:
        current.remove(bookmark)
    else:
        current.append(bookmark)
    space.bookmarks = current
    db.commit()
    return {"bookmarks": current}


@router.get("/glossary")
def glossary():
    return [
        {"en": "Primary key", "ar": "المفتاح الأساسي", "topic": "Databases"},
        {"en": "Functional dependency", "ar": "الاعتماد الوظيفي", "topic": "Databases"},
        {"en": "Normalization", "ar": "التطبيع", "topic": "Databases"},
        {"en": "Gradient descent", "ar": "الانحدار التدريجي", "topic": "Machine learning"},
        {"en": "Linear regression", "ar": "الانحدار الخطي", "topic": "Machine learning"},
        {"en": "Embedding", "ar": "تمثيل متجهي", "topic": "AI"},
        {"en": "Retrieval", "ar": "استرجاع المعلومات", "topic": "AI"},
        {"en": "User story", "ar": "قصة المستخدم", "topic": "Software engineering"},
        {"en": "Unit test", "ar": "اختبار الوحدة", "topic": "Software engineering"},
    ]
