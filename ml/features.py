FEATURES = ["elapsed_hours", "prior_attempts", "prior_accuracy"]


def feature_row(elapsed_hours: float, prior_attempts: int, prior_accuracy: float) -> list[float]:
    return [max(0.0, elapsed_hours), float(max(0, prior_attempts)),
            min(1.0, max(0.0, prior_accuracy))]
