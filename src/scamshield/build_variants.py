"""MR-02: learn spelling variants from the Zenodo Raw_text / Normalized_text pairs.
Only rows with the same number of words are aligned, and only word pairs that differ and repeat are kept."""
import argparse
import json
import re
from collections import Counter, defaultdict

import pandas as pd
from difflib import SequenceMatcher

TOK = re.compile(r"[a-z]+")


def pairs(raw, norm):
    for r, n in zip(raw, norm):
        rw, nw = str(r).lower().split(), str(n).lower().split()
        if len(rw) != len(nw):
            continue
        for a, b in zip(rw, nw):
            a, b = a.strip(".,!?:;()\"'"), b.strip(".,!?:;()\"'")
            if TOK.fullmatch(a) and TOK.fullmatch(b) and a != b and len(a) > 1:
                yield a, b


def learn(raw, norm, min_count=2, min_share=.8):
    c = defaultdict(Counter)
    for a, b in pairs(raw, norm):
        c[a][b] += 1
    out = {}
    for a, cnt in c.items():
        b, n = cnt.most_common(1)[0]
        if n >= min_count and n / sum(cnt.values()) >= min_share and SequenceMatcher(None, a, b).ratio() >= .6:
            out[a] = b
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("xlsx", default="data/raw/phishing_dataset_1000.xlsx", nargs="?")
    ap.add_argument("--out", default="src/scamshield/variants_zenodo.json")
    a = ap.parse_args()
    d = pd.read_excel(a.xlsx)
    v = learn(d.Raw_text, d.Normalized_text)
    json.dump(dict(sorted(v.items())), open(a.out, "w"), ensure_ascii=False, indent=0)
    print(len(v), "variants ->", a.out)


if __name__ == "__main__":
    main()
