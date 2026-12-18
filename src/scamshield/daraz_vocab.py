"""Word counts from Daraz reviews, for the normalizer only (never training data)."""
import argparse
import re
from collections import Counter

import pandas as pd

from .common import read_table


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("input")
    ap.add_argument("--text-col", required=True)
    ap.add_argument("--min-count", type=int, default=3)
    ap.add_argument("--out", default="data/processed/daraz_vocab.csv")
    args = ap.parse_args()
    counts = Counter()
    for text in read_table(args.input)[args.text_col].dropna():
        counts.update(re.findall(r"[a-z]{2,}", text.lower()))
    rows = [(w, c) for w, c in counts.most_common() if c >= args.min_count]
    pd.DataFrame(rows, columns=["word", "count"]).to_csv(args.out, index=False)
    print(f"{len(rows)} words")


if __name__ == "__main__":
    main()
