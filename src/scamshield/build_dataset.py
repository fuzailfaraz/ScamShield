"""Phase 2: merge labelled form sheets + Zenodo, cap templates, split by group, freeze the test set.

Inputs : data/interim/form1_clean.csv (+ labelled annotator sheets), data/processed/zenodo.csv
Output : data/processed/messages.csv (unified schema, 'split' filled), data/processed/FROZEN_TEST.txt
"""
import argparse
from pathlib import Path

import numpy as np
import pandas as pd

from .common import SCHEMA, read_table

SEED = 42


def cohen_kappa(a, b):
    a, b = pd.Series(a).astype(str), pd.Series(b).astype(str)
    po = (a == b).mean()
    pe = sum((a == c).mean() * (b == c).mean() for c in set(a) | set(b))
    return 1.0 if pe == 1 else (po - pe) / (1 - pe)


def merge_annotations(form, sheet1, sheet2):
    s1, s2 = read_table(sheet1).fillna(""), read_table(sheet2).fillna("")
    for s in (s1, s2):  # "Scam " and "scam" are the same label
        for c in ("label", "scam_type", "is_hard_negative"):
            s[c] = s[c].str.strip().str.lower()
    m = form.drop(columns=["label", "scam_type", "is_hard_negative", "annotator_1", "annotator_2"]).merge(
        s1[["id", "label", "scam_type", "is_hard_negative"]].rename(columns=lambda c: c if c == "id" else c + "_1"), on="id").merge(
        s2[["id", "label", "scam_type", "is_hard_negative"]].rename(columns=lambda c: c if c == "id" else c + "_2"), on="id")
    both = m[(m.label_1 != "") & (m.label_2 != "")]
    kappa = cohen_kappa(both.label_1, both.label_2)
    agree = m.label_1 == m.label_2
    m["label"] = np.where(agree & (m.label_1.isin(["scam", "legit"])), m.label_1, "")
    m["scam_type"] = np.where(m.label == "scam", m.scam_type_1, np.where(m.label == "legit", m.scam_type_1.where(m.scam_type_1 == "promo", ""), ""))
    m["is_hard_negative"] = m.is_hard_negative_1
    m["annotator_1"], m["annotator_2"] = m.label_1, m.label_2
    disputed = m[~agree | ~m.label.isin(["scam", "legit"])]
    return m[SCHEMA], disputed[["id", "text", "label_1", "label_2"]], kappa


def split_form(form, test_frac=.5):
    """Whole respondents go to test or train/val. Stratify roughly by scam share."""
    rng = np.random.default_rng(SEED)
    per = form.groupby("respondent_id").agg(n=("id", "size"), scam=("label", lambda s: (s == "scam").sum()))
    ids = list(per.index)
    rng.shuffle(ids)
    test, n = [], 0
    for r in ids:  # take respondents until about half the messages are in test
        if n >= test_frac * len(form):
            break
        test.append(r)
        n += per.loc[r, "n"]
    rest = [r for r in ids if r not in test]
    val = set(rest[::4])  # every 4th remaining respondent -> validation
    return form.respondent_id.map(lambda r: "test" if r in test else "val" if r in val else "train")


def split_zenodo(zen, cap=5):
    """Template groups go whole to train or val. Zenodo never enters the test set. Templates are capped."""
    rng = np.random.default_rng(SEED)
    templates = np.array(sorted(zen.template_id.unique()))
    rng.shuffle(templates)
    val_t = set(templates[: max(1, len(templates) // 5)])
    zen = zen.assign(split=np.where(zen.template_id.isin(val_t), "val", "train"))
    zen = zen.sample(frac=1, random_state=SEED)  # random pick inside each template
    return zen[zen.groupby("template_id").cumcount() < cap].sort_index()


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--form", default="data/interim/form1_clean.csv")
    ap.add_argument("--sheet1", default="data/interim/form1_annotator1.xlsx")
    ap.add_argument("--sheet2", default="data/interim/form1_annotator2.xlsx")
    ap.add_argument("--zenodo", default="data/processed/zenodo.csv")
    ap.add_argument("--cap", type=int, default=5)
    ap.add_argument("--out", default="data/processed/messages.csv")
    a = ap.parse_args()
    if Path("data/processed/FROZEN_TEST.txt").exists():
        raise SystemExit("Test set already frozen. Delete FROZEN_TEST.txt only if the whole team agrees.")
    form, disputed, kappa = merge_annotations(pd.read_csv(a.form, dtype=str).fillna(""), a.sheet1, a.sheet2)
    disputed.to_csv("data/interim/disputed_for_third_member.csv", index=False)
    print(f"kappa = {kappa:.2f} (target >= 0.70); disputed/unlabelled rows: {len(disputed)}")
    form = form[form.label.isin(["scam", "legit"])].copy()
    form["split"] = split_form(form)
    zen = split_zenodo(pd.read_csv(a.zenodo, dtype=str).fillna(""), a.cap)
    out = pd.concat([form, zen], ignore_index=True)[SCHEMA]
    test = out[out.split == "test"]
    print(out.groupby(["split", "source", "label"]).size().to_string())
    if len(test) < 100 or test.label.nunique() < 2:
        print("WARNING: test set has fewer than 100 messages or one class only. Collect more data before freezing.")
    out.to_csv(a.out, index=False)
    Path("data/processed/FROZEN_TEST.txt").write_text("\n".join(test.id) + "\n")
    print("Test ids frozen. Evaluate on them once, at the end.")


if __name__ == "__main__":
    main()
