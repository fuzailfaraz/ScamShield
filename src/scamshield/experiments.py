"""E1-E5 (MR-08). Run once at the end: it reads the frozen test set."""
import argparse
import json

import numpy as np
import pandas as pd
from sklearn.metrics import confusion_matrix, f1_score, precision_score, recall_score

from .perturb import perturb
from .predictor import Predictor
from .train import models, prep
from .rules import analyze


def metrics(y, pred):
    tn, fp, fn, tp = confusion_matrix(y, pred, labels=[0, 1]).ravel()
    return {"precision": round(precision_score(y, pred, zero_division=0), 3), "recall": round(recall_score(y, pred), 3),
            "f1": round(f1_score(y, pred), 3), "macro_f1": round(f1_score(y, pred, average="macro"), 3),
            "fp_rate": round(fp / max(1, fp + tn), 3), "confusion": [[int(tn), int(fp)], [int(fn), int(tp)]], "n": len(y)}


def fit(train, seeds, norm=True):
    return [models(s)["logreg"].fit(prep(train, norm), (train.label == "scam").astype(int)) for s in seeds]


def agg(runs):
    keys = ["precision", "recall", "f1", "macro_f1", "fp_rate"]
    return {**{k: f"{np.mean([r[k] for r in runs]):.3f} +- {np.std([r[k] for r in runs]):.3f}" for k in keys}, "confusion_seed0": runs[0]["confusion"], "n": runs[0]["n"]}


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--data", default="data/processed/messages.csv")
    ap.add_argument("--seeds", type=int, nargs="+", default=[0, 1, 2])
    ap.add_argument("--out", default="reports/experiments.json")
    a = ap.parse_args()
    df = pd.read_csv(a.data, dtype=str).fillna("")
    tr, test = df[df.split.isin(["train", "val"])], df[df.split == "test"]
    ytest = (test.label == "scam").astype(int).values
    form_tr, zen_tr = tr[tr.source != "zenodo"], tr[tr.source == "zenodo"]
    out = {}
    ev = lambda ms, t=test, norm=True: agg([metrics((t.label == "scam").astype(int), m.predict(prep(t, norm))) for m in ms])
    out["E1 train Zenodo -> test form"] = ev(fit(zen_tr, a.seeds))
    out["E2 train both -> test held-out respondents"] = ev(fit(tr, a.seeds))
    out["E3 normalizer ON"] = out["E2 train both -> test held-out respondents"]
    out["E3 normalizer OFF"] = agg([metrics(ytest, m.predict(prep(test, False))) for m in fit(tr, a.seeds, norm=False)])
    ms = fit(tr, a.seeds)
    scam_t = test[test.label == "scam"]
    adv = scam_t.assign(text=[perturb(t) for t in scam_t.text])
    clean_r = np.mean([m.predict(prep(scam_t)).mean() for m in ms])
    adv_r = np.mean([m.predict(prep(adv)).mean() for m in ms])
    P = Predictor(model_dir="/nonexistent")
    rules_pred = lambda t: [int(P.predict(x)["verdict"] != "safe") for x in t]
    out["E4 adversarial (TF-IDF model)"] = {"recall_clean": round(clean_r, 3), "recall_adversarial": round(adv_r, 3), "drop": round(clean_r - adv_r, 3)}
    out["E4 adversarial (rules only)"] = {"recall_clean": round(np.mean(rules_pred(scam_t.text)), 3), "recall_adversarial": round(np.mean(rules_pred(adv.text)), 3)}
    legit = test[test.label == "legit"]
    fp = legit[[bool(p) for p in ms[0].predict(prep(legit))]]
    out["E5 false positives (model)"] = {"count": len(fp), "of": len(legit), "texts": list(fp.text[:20])}
    if __import__("pathlib").Path("models/fast.joblib").exists():  # the engine the API really uses (trained on train only)
        H = Predictor(model_dir="models")
        hp = [int(H.predict(x)["verdict"] != "safe") for x in test.text]
        out["HYBRID as deployed (sus or scam counts as flagged)"] = metrics(ytest, hp)
        hs = [int(H.predict(x)["verdict"] == "scam") for x in test.text]
        out["HYBRID strict (only 'scam' verdict)"] = metrics(ytest, hs)
    out["rules only on test"] = metrics(ytest, rules_pred(test.text))
    Path = __import__("pathlib").Path
    Path(a.out).write_text(json.dumps(out, indent=1, ensure_ascii=False))
    print(json.dumps(out, indent=1, ensure_ascii=False))


if __name__ == "__main__":
    main()
