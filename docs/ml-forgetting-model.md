# Recall model notes

The displayed target is the probability of a correct answer on a future review. It is a proxy for recall and can be affected by question difficulty or guessing.

## Baseline

Without a model path the API uses the most recent outcome and an exponential decay over 72 hours. Unreviewed pages have no estimate. The baseline is a heuristic and has no measured accuracy claim.

## Training

The CSV columns are `reviewed_at`, `elapsed_hours`, `prior_attempts`, `prior_accuracy` and `correct`. The first three numeric features are computed before each answer. `correct` is 0 or 1.

```powershell
& backend/.venv/Scripts/python.exe -m ml.export SPACE_ID reviews.csv
& backend/.venv/Scripts/python.exe -m ml.train reviews.csv --output ml/artifacts/retention.joblib
& backend/.venv/Scripts/python.exe -m ml.evaluate HELD_OUT.csv ml/artifacts/retention.joblib
```

Training uses logistic regression with scaling, a separate sigmoid calibration split and a final chronological test split. At least twenty distinct timestamps and both outcomes in all splits are required. Calibration uses stratified folds sized to the held-out calibration data; the fitted base classifier is frozen during calibration. The artifact metadata reports Brier score, log loss and ROC AUC when defined.

Set `ML_MODEL_PATH` to the resulting artifact path when starting the API. The artifact must be available to the API process. Evaluation data should be later than the training data. The included tests use synthetic data to verify the pipeline only.

## Limitations

This is a starting model. More data is needed to evaluate performance across learners and subjects. A time split alone does not measure generalization to new learners. No real learner performance metrics are available in this repository.

Reference [scikit-learn probability calibration](https://scikit-learn.org/stable/modules/calibration.html).
