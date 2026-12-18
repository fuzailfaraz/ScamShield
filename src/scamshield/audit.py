"""Counts per source, label, scam type and language, plus template statistics."""
import argparse
from pathlib import Path

import pandas as pd

from .common import SCHEMA


def table(df, rows, cols):
    t = pd.crosstab(df[rows].replace("", "(unlabelled)"), df[cols].replace("", "(unlabelled)"), margins=True)
    head = "| " + " | ".join([rows, *map(str, t.columns)]) + " |"
    lines = [head, "|" + "---|" * (len(t.columns) + 1)]
    lines += ["| " + " | ".join([str(i), *map(str, r)]) + " |" for i, r in zip(t.index, t.values)]
    return "\n".join(lines)


def load(files) -> pd.DataFrame:
    frames = [pd.read_csv(f, dtype=str).reindex(columns=SCHEMA) for f in files]
    return pd.concat(frames, ignore_index=True).fillna("")


def report(df) -> str:
    parts = ["# Data audit", f"Total rows: {len(df)}"]
    for rows, cols in (("source", "label"), ("source", "scam_type"), ("language", "label")):
        parts += [f"## {rows} x {cols}", table(df, rows, cols)]
    t = df[df["template_id"] != ""]["template_id"].value_counts()
    if len(t):
        parts += ["## Templates", f"{len(t)} templates; largest {t.iloc[0]} rows; "
                  f"{int(t.clip(upper=5).sum())} rows left after a cap of 5 per template."]
    r = df[df["respondent_id"] != ""]["respondent_id"].nunique()
    parts += ["## Respondents", str(r)]
    return "\n\n".join(parts) + "\n"


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("files", nargs="*")
    ap.add_argument("--out", default="reports/audit.md")
    args = ap.parse_args()
    files = args.files or [*Path("data/interim").glob("*_clean.csv"), *Path("data/processed").glob("zenodo.csv")]
    if not files:
        raise SystemExit("No data files yet. Run prepare_form or prepare_zenodo first.")
    df = load(files)
    Path(args.out).write_text(report(df), encoding="utf-8")
    print(f"Wrote {args.out}")


if __name__ == "__main__":
    main()
