"""Export review features from the configured study database."""
import argparse
import csv
from pathlib import Path
from backend.app.db import SessionLocal
from backend.app.repositories.study import StudyRepository


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("space_id")
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    with SessionLocal() as session, args.output.open("w", encoding="utf-8", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(["reviewed_at", "elapsed_hours", "prior_attempts", "prior_accuracy", "correct"])
        for review in StudyRepository(session).reviews(args.space_id):
            writer.writerow([review.reviewed_at.isoformat(), review.elapsed_hours,
                             review.prior_attempts, review.prior_accuracy, int(review.correct)])
