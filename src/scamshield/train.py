"""Phase 4: TF-IDF baselines (MR-03), hybrid tuning (MR-05). Tuning uses validation only."""
import argparse
import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.calibration import CalibratedClassifierCV
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import FeatureUnion, make_pipeline
from sklearn.svm import LinearSVC

from .normalizer import normalize
from .rules import analyze


def features():
    return FeatureUnion([("w", TfidfVectorizer(ngram_range=(1, 2), min_df=1, sublinear_tf=True)),
                         ("c", TfidfVectorizer(analyzer="char_wb", ngram_range=(2, 5), min_df=2, sublinear_tf=True))])


def models(seed=0):
    return {"nb": make_pipeline(features(), MultinomialNB(alpha=.3)),
            "logreg": make_pipeline(features(), LogisticRegression(max_iter=2000, C=3, class_weight="balanced", random_state=seed)),
            "svm": make_pipeline(features(), CalibratedClassifierCV(LinearSVC(class_weight="balanced", random_state=seed), cv=3))}


def prep(df, use_norm=True):
    return [normalize(t) if use_norm else t.lower() for t in df.text]


def tune_hybrid(p_model, rule, y):
    """Grid search weight and the two thresholds on validation data."""
    best = (-1, None)
    for w in np.arange(0, 1.01, .1):
        s = (w * p_model + (1 - w) * rule) * 100
        for sus in range(20, 60, 5):
            for scam in range(sus + 10, 95, 5):
                # reward scam recall but penalise false alarms on legit (they count 2x)
                pred = s >= scam
                fp = ((pred) & (y == 0)).sum() / max(1, (y == 0).sum())
                f1 = f1_score(y, s >= sus)
                obj = f1 - 2 * fp
                if obj > best[0]:
                    best = (obj, {"model_weight": round(float(w), 2), "sus": sus, "scam": scam})
    return best[1]


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--data", default="data/processed/messages.csv")
    ap.add_argument("--out", default="models")
    ap.add_argument("--seed", type=int, default=0)
    a = ap.parse_args()
    df = pd.read_csv(a.data, dtype=str).fillna("")
    tr, va = df[df.split == "train"], df[df.split == "val"]
    ytr, yva = (tr.label == "scam").astype(int), (va.label == "scam").astype(int)
    res = {}
    for name, m in models(a.seed).items():
        m.fit(prep(tr), ytr)
        res[name] = round(f1_score(yva, m.predict(prep(va))), 3)
    print("validation F1:", res)
    best = max(res, key=res.get)
    model = models(a.seed)[best].fit(prep(tr), ytr)
    p = model.predict_proba(prep(va))[:, 1]
    rule = np.array([analyze(t)["score"] for t in va.text])
    cfg = tune_hybrid(p, rule, yva.values)
    out = Path(a.out)
    out.mkdir(exist_ok=True)
    joblib.dump(model, out / "fast.joblib")
    (out / "hybrid.json").write_text(json.dumps(cfg))
    (out / "validation_metrics.json").write_text(json.dumps({"val_f1": res, "chosen": best, "hybrid": cfg}, indent=1))
    print("chosen:", best, cfg)


if __name__ == "__main__":
    main()
