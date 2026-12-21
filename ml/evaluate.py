import argparse
import json
from pathlib import Path
import joblib
from .train import arrays, load_rows, metrics


def evaluate(data: Path, model: Path):
    x, y = arrays(load_rows(data))
    return metrics(joblib.load(model), x, y)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("data", type=Path)
    parser.add_argument("model", type=Path)
    args = parser.parse_args()
    print(json.dumps(evaluate(args.data, args.model), indent=2))
