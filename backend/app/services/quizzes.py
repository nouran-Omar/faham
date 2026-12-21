from sqlalchemy.orm import Session
from ..models import Lecture, Quiz, Review, now
from ..repositories.study import StudyRepository
from .memory import review_features


def create_quiz(session: Session, lecture: Lecture, page: int | None, locale: str) -> Quiz:
    repo = StudyRepository(session)
    chunks = repo.chunks(lecture.id)
    if page is not None:
        chunks = [c for c in chunks if c.page == page]
    else:
        reviews = [r for r in repo.reviews(lecture.space_id) if r.lecture_id == lecture.id]
        weak = {r.page for r in reviews if not r.correct}
        chunks.sort(key=lambda c: (c.page not in weak, c.page))
    questions = []
    seen = set()
    for chunk in chunks:
        if chunk.page in seen:
            continue
        seen.add(chunk.page)
        excerpt = chunk.text[:180]
        alternatives = [c.text[:180] for c in repo.chunks(lecture.id)
                        if c.page != chunk.page and c.text[:180] != excerpt][:3]
        alternatives += (["لا توجد عبارة في الصفحة.", "الصفحات كلها متطابقة.", "لم تُرفع المحاضرة."]
                         if locale == "ar" else
                         ["The page contains no text.", "All pages are identical.", "No lecture was uploaded."])
        options = alternatives[:3]
        correct = len(questions) % 4
        options.insert(correct, excerpt)
        question = (f"أي عبارة وردت في صفحة {chunk.page}؟" if locale == "ar"
                    else f"Which excerpt appears on page {chunk.page}?")
        questions.append({"question": question, "options": options, "correct": correct,
                          "page": chunk.page, "explanation": excerpt})
        if len(questions) == 5:
            break
    quiz = Quiz(space_id=lecture.space_id, lecture_id=lecture.id, questions=questions)
    session.add(quiz)
    session.commit()
    return quiz


def answer_quiz(session: Session, quiz: Quiz, index: int, choice: int) -> dict:
    if index >= len(quiz.questions) or choice >= 4:
        raise ValueError("Question or choice does not exist")
    question = quiz.questions[index]
    repo = StudyRepository(session)
    existing = repo.answer(quiz.id, index)
    if not existing:
        history = [r for r in repo.reviews(quiz.space_id)
                   if r.lecture_id == quiz.lecture_id and r.page == question["page"]]
        elapsed, attempts, accuracy = review_features(history)
        existing = Review(space_id=quiz.space_id, lecture_id=quiz.lecture_id, quiz_id=quiz.id,
                          question_index=index, page=question["page"],
                          correct=choice == question["correct"], elapsed_hours=elapsed,
                          prior_attempts=attempts, prior_accuracy=accuracy, reviewed_at=now())
        session.add(existing)
        session.commit()
    return {"correct": existing.correct, "correct_choice": question["correct"],
            "explanation": question["explanation"], "page": question["page"]}
