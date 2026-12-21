import csv
from datetime import datetime, timedelta, timezone

from ml.evaluate import evaluate
from ml.train import train


def demo_csv(path):
    columns = ["reviewed_at", "elapsed_hours", "prior_attempts", "prior_accuracy", "correct"]
    start = datetime(2025, 1, 1, tzinfo=timezone.utc)
    with path.open("w", encoding="utf-8", newline="") as stream:
        writer = csv.DictWriter(stream, fieldnames=columns)
        writer.writeheader()
        for i in range(30):
            writer.writerow({
                "reviewed_at": (start + timedelta(hours=i)).isoformat(),
                "elapsed_hours": (i % 6) * 4,
                "prior_attempts": i % 4,
                "prior_accuracy": (i % 5) / 4,
                "correct": i % 2,
            })


def test_chronological_training_and_evaluation(tmp_path):
    data = tmp_path / "demo.csv"
    model = tmp_path / "model.joblib"
    demo_csv(data)

    metadata = train(data, model)
    scores = evaluate(data, model)

    assert model.exists()
    assert metadata["split"].startswith("chronological")
    assert set(scores) == {"brier", "log_loss", "roc_auc"}
    assert 0 <= scores["brier"] <= 1
    assert scores["log_loss"] >= 0
