"""Version 2: settled Form 1 labels + Form 2 (synthetic, TRAINING ONLY).

Model choice and thresholds use out-of-fold predictions on real, non-test Form 1 messages.
The old FROZEN_TEST.txt is left unchanged. Run: python -m src.scamshield.build_v2"""
import json
import re
import xml.etree.ElementTree as ET
import zipfile
from difflib import SequenceMatcher
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.model_selection import GroupKFold

from .build_dataset import cohen_kappa
from .common import SCHEMA, mask_template, read_table, redact
from .predictor import high_risk
from .rules import analyze
from .train import models, prep, tune_hybrid

OPENERS = r"(?i)^\s*(aoa( sir)?|assalam o alaikum!?|janab|urgent|alert!?|zaroori ittla|mubarak ho!?|khushkhabri!?|dear customer)[,:!]?\s*"
TAILS = r"(?i)\s*(warna zimmedar|ye mauqa|time bohat|kisi ko mat|offer mehd).*$"


def _read_xlsx(path):
    """Read first worksheet of an .xlsx file via openpyxl or stdlib zip/XML fallback."""
    try:
        return read_table(path).fillna("")
    except ImportError:
        ns = {"s": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
        with zipfile.ZipFile(path) as zf:
            shared = []
            if "xl/sharedStrings.xml" in zf.namelist():
                root = ET.fromstring(zf.read("xl/sharedStrings.xml"))
                shared = ["".join(t.text or "" for t in si.findall(".//s:t", ns)) for si in root.findall("s:si", ns)]
            ws = ET.fromstring(zf.read("xl/worksheets/sheet1.xml"))
            rows = []
            for row in ws.findall(".//s:sheetData/s:row", ns):
                vals = []
                for c in row.findall("s:c", ns):
                    t = c.attrib.get("t")
                    v = c.find("s:v", ns)
                    txt = v.text if v is not None else ""
                    if t == "s" and txt != "":
                        txt = shared[int(txt)]
                    elif t == "inlineStr":
                        is_el = c.find("s:is", ns)
                        txt = "".join(el.text or "" for el in is_el.findall(".//s:t", ns)) if is_el is not None else ""
                    vals.append(txt)
                rows.append(vals)
        width = len(rows[0])
        padded = [r + [""] * (width - len(r)) for r in rows[1:]]
        return pd.DataFrame(padded, columns=rows[0], dtype=str).fillna("")


def form1_labels(form):
    """Settled Form 1 labels from form1_resolved.csv, plus original annotator kappa stats."""
    ali = _read_xlsx("data/interim/form1_annotator_ali.xlsx")
    fuz = read_table("data/interim/form1_annotator1_fuz.csv").fillna("")
    a = dict(zip(ali.id, ali.label.str.strip().str.lower()))
    raw = dict(zip(fuz.id, fuz.label.str.strip().str.lower()))
    b = {i: "legit" if v == "unsure" else v for i, v in raw.items()}
    ids = list(form.id)
    stats = {"kappa_as_labelled": round(float(cohen_kappa([a[i] for i in ids], [raw[i] for i in ids])), 3),
             "kappa_unsure_as_legit": round(float(cohen_kappa([a[i] for i in ids], [b[i] for i in ids])), 3)}
    resolved_path = Path("data/interim/form1_resolved.csv")
    if resolved_path.exists():
        res = read_table(resolved_path).fillna("")
        fl = dict(zip(res.id, res.final_label.str.strip().str.lower()))
        st = dict(zip(res.id, res.scam_type.str.strip()))
        hn = dict(zip(res.id, res.is_hard_negative.str.strip()))
        labels = form.id.map(lambda i: fl[i] if fl.get(i) in ("scam", "legit") else "")
        return form.assign(label=labels, scam_type=form.id.map(st), is_hard_negative=form.id.map(hn),
                           annotator_1=form.id.map(a), annotator_2=form.id.map(raw)), stats
    agreed = form.id.map(lambda i: a[i] if a[i] == b[i] and a[i] in ("scam", "legit") else "")
    return form.assign(label=agreed, annotator_1=form.id.map(a), annotator_2=form.id.map(raw)), stats


def form2_rows(test_texts):
    fuz_path = Path("data/interim/form2_annotator_fuz.csv")
    raw_path = Path("data/raw/form2_annotator.csv")
    src_path = fuz_path if fuz_path.exists() else raw_path
    d = read_table(src_path).fillna("")
    key = lambda s: " ".join(re.sub(r"[^a-z ]", " ", s.lower()).split())
    tests, seen, rows = [key(t) for t in test_texts], set(), []
    for r in d.itertuples():
        if r.label.strip().lower() not in ("scam", "legit"):
            continue
        raw_text = getattr(r, "text_raw", "") or getattr(r, "text", "")
        text = re.sub(r"\b03\d\d[- ]?[Xx]{7}\b", "<PHONE>", redact(raw_text))
        text = re.sub(TAILS, "", re.sub(OPENERS, "", text)).strip(" .!,👇🎉")
        text = re.sub(r"\burltoken\b", "http://example.com", text)
        text = re.sub(r"\bphonetoken\b", "<PHONE>", text)
        text = re.sub(r"\bnumtoken\b", "<NUMBER>", text)
        k = key(mask_template(text))
        if not text or k in seen or any(SequenceMatcher(None, key(text), t).ratio() > .85 for t in tests):
            continue
        seen.add(k)
        rec = dict.fromkeys(SCHEMA, "")
        rec.update(id=f"form2-{len(rows) + 1:04d}", text=text, label=r.label.strip().lower(),
                   scam_type=getattr(r, "scam_type", getattr(r, "category", "")),
                   source="form2", is_synthetic="1", split="train",
                   respondent_id=f"F2-{r.response_id}", template_id="S" + str(len(rows)))
        rows.append(rec)
    return pd.DataFrame(rows, columns=SCHEMA)


def fit(train, syn_weight):
    w = np.where(train.source == "form2", syn_weight, 1.0)
    return models(0)["logreg"].fit(prep(train), (train.label == "scam").astype(int), logisticregression__sample_weight=w)


def scores(texts, p, cfg):
    rules = [analyze(t) for t in texts]
    s = np.round((cfg["model_weight"] * p + (1 - cfg["model_weight"]) * np.array([r["score"] for r in rules])) * 100)
    return np.array([max(v, cfg["sus"]) if high_risk(r) else v for v, r in zip(s, rules)])


def measure(y, flagged):
    return {"caught": int((flagged & (y == 1)).sum()), "scams": int((y == 1).sum()),
            "false_alarms": int((flagged & (y == 0)).sum()), "legit": int((y == 0).sum())}


def main():
    old = pd.read_csv("data/processed/messages.csv", dtype=str).fillna("")
    form, stats = form1_labels(pd.read_csv("data/interim/form1_clean.csv", dtype=str).fillna(""))
    frozen = set(Path("data/processed/FROZEN_TEST.txt").read_text().split())
    test_rids = set(form.loc[form.id.isin(frozen), "respondent_id"])
    test = form[form.id.isin(frozen) & (form.label != "")].assign(split="test")
    real = form[~form.respondent_id.isin(test_rids) & (form.label != "")].assign(split="train").reset_index(drop=True)
    zen = old[old.source == "zenodo"].assign(split="train")
    syn = form2_rows(form[form.id.isin(frozen)].text)
    yr = (real.label == "scam").astype(int).values

    options = {}
    for name, weight in (("without Form 2", None), ("Form 2 weight 0.25", .25), ("Form 2 weight 1", 1.0)):
        extra = [] if weight is None else [syn]
        p = np.zeros(len(real))
        for tr, va in GroupKFold(5).split(real, groups=real.respondent_id):
            m = fit(pd.concat([zen, real.iloc[tr], *extra]), weight or 0)
            p[va] = m.predict_proba(prep(real.iloc[va]))[:, 1]
        rule = np.array([analyze(t)["score"] for t in real.text])
        cfg = tune_hybrid(p, rule, yr)
        r = measure(yr, scores(real.text, p, cfg) >= cfg["sus"])
        obj = 2 * r["caught"] / (r["caught"] + r["scams"] + r["false_alarms"]) - 2 * r["false_alarms"] / max(1, r["legit"])
        options[name] = {"weight": weight, "cfg": cfg, "cross_validation": r, "objective": round(obj, 3)}
    best = max(options, key=lambda k: options[k]["objective"])
    o = options[best]
    parts = [zen, real] + ([] if o["weight"] is None else [syn])
    model = fit(pd.concat(parts), o["weight"] or 0)
    joblib.dump(model, "models/fast.joblib")
    Path("models/hybrid.json").write_text(json.dumps(o["cfg"]))
    yt = (test.label == "scam").astype(int).values
    no_f2_opt = options["without Form 2"]
    no_f2_model = fit(pd.concat([zen, real]), 0)
    test_without_form2 = measure(yt, scores(test.text, no_f2_model.predict_proba(prep(test))[:, 1], no_f2_opt["cfg"]) >= no_f2_opt["cfg"]["sus"])
    result = {"labels": stats, "rows": {"zenodo": len(zen), "form1_train": len(real), "form1_test": len(test),
                                       "form2_synthetic": len(syn)},
              "options": options, "chosen": best,
              "test_without_form2": test_without_form2,
              "test": measure(yt, scores(test.text, model.predict_proba(prep(test))[:, 1], o["cfg"]) >= o["cfg"]["sus"])}
    pd.concat([*parts, test])[SCHEMA].to_csv("data/processed/messages_v2.csv", index=False)
    Path("reports/results_v2.json").write_text(json.dumps(result, indent=1))
    print(json.dumps(result, indent=1))


if __name__ == "__main__":
    main()
