"""Train a next-review correctness model on chronological review records."""
import argparse
import csv
import json
from datetime import datetime, timezone
from pathlib import Path
import joblib
import numpy as np
import sklearn
from sklearn.calibration import CalibratedClassifierCV
from sklearn.frozen import FrozenEstimator
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import brier_score_loss, log_loss, roc_auc_score
from sklearn.model_selection import StratifiedKFold
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from .features import FEATURES, feature_row


def parse_time(value: str) -> datetime:
    parsed = datetime.fromisoformat(value.strip().replace("Z", "+00:00"))
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=timezone.utc)
    return parsed.astimezone(timezone.utc)


def load_rows(path: Path):
    with path.open(encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))
    for row in rows:
        row["_time"] = parse_time(row["reviewed_at"])
    rows.sort(key=lambda r: r["_time"])
    return rows


def arrays(rows):
    x = [feature_row(float(r["elapsed_hours"]), int(r["prior_attempts"]),
                     float(r["prior_accuracy"])) for r in rows]
    y = [int(r["correct"]) for r in rows]
    return np.asarray(x), np.asarray(y)


def metrics(model, x, y):
    p = model.predict_proba(x)[:, 1]
    return {"brier": float(brier_score_loss(y, p)),
            "log_loss": float(log_loss(y, p, labels=[0, 1])),
            "roc_auc": float(roc_auc_score(y, p)) if len(set(y)) == 2 else None}


def train(data: Path, output: Path):
    rows = load_rows(data)
    times = sorted({r["_time"] for r in rows})
    if len(times) < 20:
        raise ValueError("At least 20 distinct review timestamps are required for chronological train, calibration and test splits.")
    first, second = times[int(len(times)*0.6)], times[int(len(times)*0.8)]
    train_rows = [r for r in rows if r["_time"] < first]
    calibration_rows = [r for r in rows if first <= r["_time"] < second]
    test_rows = [r for r in rows if r["_time"] >= second]
    x, y = arrays(train_rows)
    xc, yc = arrays(calibration_rows)
    xt, yt = arrays(test_rows)
    if len(set(y)) < 2 or len(set(yc)) < 2 or len(set(yt)) < 2:
        raise ValueError("Training, calibration and test splits each need both outcomes.")
    base = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))
    base.fit(x, y)
    calibration_folds = min(3, min(np.bincount(yc)))
    if calibration_folds < 2:
        raise ValueError("Calibration needs at least two examples from each outcome.")
    model = CalibratedClassifierCV(
        estimator=FrozenEstimator(base), method="sigmoid",
        cv=StratifiedKFold(n_splits=calibration_folds, shuffle=True, random_state=42),
        ensemble=True,
    )
    model.fit(xc, yc)
    output.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, output)
    metadata = {"features": FEATURES, "target": "next_review_correct",
                "split": "chronological 60/20/20 by distinct timestamps",
                "counts": {"train": len(y), "calibration": len(yc), "test": len(yt)},
                "test_metrics": metrics(model, xt, yt), "sklearn": sklearn.__version__,
                "created_at": datetime.now(timezone.utc).isoformat()}
    output.with_suffix(".json").write_text(json.dumps(metadata, indent=2), encoding="utf-8")
    return metadata


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("data", type=Path)
    parser.add_argument("--output", type=Path, default=Path("ml/artifacts/retention.joblib"))
    args = parser.parse_args()
    print(json.dumps(train(args.data, args.output), indent=2))
