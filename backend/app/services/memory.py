from collections import defaultdict
from datetime import timedelta
from functools import lru_cache
from math import exp
import joblib
from sqlalchemy.orm import Session
from ml.features import feature_row
from ..config import Settings
from ..models import Review, now
from ..repositories.study import StudyRepository


@lru_cache
def load_model(path: str):
    return joblib.load(path)


def review_features(history: list[Review], at=None) -> tuple[float, int, float]:
    if not history:
        return 0.0, 0, 0.0
    at = at or now()
    elapsed = max(0.0, (at - history[-1].reviewed_at).total_seconds() / 3600)
    return elapsed, len(history), sum(r.correct for r in history) / len(history)


def estimate(history: list[Review], at, settings: Settings) -> float | None:
    if not history:
        return None
    elapsed, attempts, accuracy = review_features(history, at)
    if settings.model_path:
        row = feature_row(elapsed, attempts, accuracy)
        return float(load_model(settings.model_path).predict_proba([row])[0][1])
    return (0.9 if history[-1].correct else 0.35) * exp(-elapsed / 72)


def dashboard(session: Session, space_id: str, settings: Settings) -> dict:
    repo = StudyRepository(session)
    reviews = repo.reviews(space_id)
    lectures = repo.lectures(space_id)
    dates = {r.reviewed_at.date() for r in reviews}
    day = now().date()
    if day not in dates:
        day -= timedelta(days=1)
    streak = 0
    while day in dates:
        streak += 1
        day -= timedelta(days=1)
    xp = 50 * sum(r.correct for r in reviews)
    grouped = defaultdict(list)
    for review in reviews:
        grouped[(review.lecture_id, review.page)].append(review)
    at = now()
    heatmap = []
    queue = []
    for lecture in lectures:
        for page in lecture.pages:
            history = grouped[(lecture.id, page["number"])]
            probability = estimate(history, at, settings)
            item = {"lecture_id": lecture.id, "lecture_name": lecture.name, "page": page["number"],
                    "probability": probability, "attempts": len(history)}
            heatmap.append(item)
            if probability is not None:
                queue.append(item)
    queue.sort(key=lambda item: item["probability"])
    weakest = queue[0] if queue else None
    curve = []
    if weakest:
        history = grouped[(weakest["lecture_id"], weakest["page"])]
        curve = [{"day": d, "probability": estimate(history, at + timedelta(days=d), settings)}
                 for d in range(7)]
    return {"xp": xp, "level": 1 + xp // 1000, "streak_days": streak,
            "lecture_count": len(lectures), "review_count": len(reviews),
            "correct_count": sum(r.correct for r in reviews),
            "today_count": sum(r.reviewed_at.date() == now().date() for r in reviews),
            "state": "ready" if reviews else "cold_start", "heatmap": heatmap,
            "queue": queue[:10], "curve": curve,
            "estimate_mode": "model" if settings.model_path else "heuristic"}
