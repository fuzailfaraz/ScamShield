"""Phase 4 step 1 without form labels: Zenodo-only baselines, random vs group split.
Shows how much a random split inflates the score on templated data. Not a result for the project."""
import argparse
import json

import numpy as np
import pandas as pd
from sklearn.metrics import f1_score
from sklearn.model_selection import GroupShuffleSplit, train_test_split

from .build_dataset import split_zenodo
from .train import models, prep

SEEDS = (0, 1, 2)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--zenodo", default="data/processed/zenodo.csv")
    ap.add_argument("--out", default="reports/zenodo_baseline.json")
    a = ap.parse_args()
    z = pd.read_csv(a.zenodo, dtype=str).fillna("")
    y = (z.label == "scam").astype(int).values
    out = {}
    for name in ("nb", "logreg", "svm"):
        rand, grp, capped = [], [], []
        for s in SEEDS:
            tr, te = train_test_split(range(len(z)), test_size=.25, random_state=s, stratify=y)
            m = models(s)[name].fit(prep(z.iloc[tr]), y[tr])
            rand.append(f1_score(y[te], m.predict(prep(z.iloc[te]))))
            gs = GroupShuffleSplit(1, test_size=.25, random_state=s)
            tr, te = next(gs.split(z, y, groups=z.template_id))
            m = models(s)[name].fit(prep(z.iloc[tr]), y[tr])
            grp.append(f1_score(y[te], m.predict(prep(z.iloc[te]))))
            # same group split, but templates capped at 5 rows in train
            trd = z.iloc[tr].sample(frac=1, random_state=s)
            trd = trd[trd.groupby("template_id").cumcount() < 5]
            m = models(s)[name].fit(prep(trd), (trd.label == "scam").astype(int))
            capped.append(f1_score(y[te], m.predict(prep(z.iloc[te]))))
        f = lambda v: f"{np.mean(v):.3f} +- {np.std(v):.3f}"
        out[name] = {"random_split_f1": f(rand), "group_split_f1": f(grp), "group_split_capped_f1": f(capped)}
    json.dump(out, open(a.out, "w"), indent=1)
    print(json.dumps(out, indent=1))


if __name__ == "__main__":
    main()
