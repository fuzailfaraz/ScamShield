"""Convert the Zenodo xlsx to the unified schema and derive template_id."""
import argparse
import hashlib
from pathlib import Path

import pandas as pd

from .common import SCHEMA, guess_language, mask_template, read_table, redact

LABELS = {"0": "legit", "1": "scam", "legit": "legit", "legitimate": "legit", "phishing": "scam"}


def find(df, *names):
    lower = {c.lower().strip(): c for c in df.columns}
    for n in names:
        if n in lower:
            return lower[n]
    return None


def convert(df) -> pd.DataFrame:
    text_col = find(df, "raw_text", "text", "message")
    label_col = find(df, "labels", "label", "class")
    if not text_col or not label_col:
        raise SystemExit(f"Could not find text/label columns in: {list(df.columns)}")
    labels = df[label_col].astype(str).str.strip().str.lower().map(LABELS)
    if labels.isna().any():
        raise SystemExit(f"Unknown label values: {sorted(df[label_col][labels.isna()].astype(str).unique())}")
    out = pd.DataFrame("", index=df.index, columns=SCHEMA)
    out["id"] = [f"zen-{i + 1:04d}" for i in range(len(df))]
    out["text"] = df[text_col].fillna("").map(redact)
    out["label"] = labels
    out["language"] = out["text"].map(guess_language)
    out["source"] = "zenodo"
    out["is_synthetic"] = 0  # provenance is not stated on the record page
    out["template_id"] = out["text"].map(lambda t: "T" + hashlib.sha1(mask_template(t).encode()).hexdigest()[:8])
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("input")
    ap.add_argument("--out", default="data/processed/zenodo.csv")
    args = ap.parse_args()
    out = convert(read_table(args.input))
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    out.to_csv(args.out, index=False)
    sizes = out["template_id"].value_counts()
    print(f"{len(out)} rows, {len(sizes)} templates, largest template {sizes.iloc[0]} rows")


if __name__ == "__main__":
    main()
