"""Clean a Google Form export: keep message columns only, anonymise, redact, de-duplicate."""
import argparse
import hashlib
import hmac
import re
import secrets
from difflib import SequenceMatcher
from pathlib import Path

import pandas as pd

from .common import SCHEMA, guess_language, read_table, redact


def get_salt(path=Path(".respondent_salt")) -> bytes:
    if not path.exists():
        path.write_text(secrets.token_hex(16))
    return path.read_text().strip().encode()


def respondent_id(key: str, salt: bytes) -> str:
    return "R" + hmac.new(salt, key.encode(), hashlib.sha256).hexdigest()[:8]


def is_junk(text: str) -> bool:
    words = re.findall(r"\w+", text)
    if len(words) < 2:
        return True
    letters = re.sub(r"\W", "", text.lower())
    return len(set(letters)) < 4


def _key(text: str) -> str:
    return " ".join(re.sub(r"[^\w\s<>]", " ", text.lower()).split())


def near_duplicate(key: str, seen: list, threshold=0.92) -> bool:
    nums = re.findall(r"\d+", key)
    return any(key == s or (nums == re.findall(r"\d+", s) and SequenceMatcher(None, key, s).ratio() >= threshold)
               for s in seen)


TALLY_META = ("submission id", "respondent id", "submitted at", "created at", "timestamp")
TALLY_CONSENT_PREFIX = "Main ijazat"
TALLY_AGE_PREFIX = "Meri umar"


def consent_ok(value):
    """Checkbox exports differ (true/false, Yes/No, label text, blank). Blank or false means no consent."""
    if pd.isna(value):
        return False
    return str(value).strip().lower() not in ("", "false", "no", "0", "unchecked", "nan")


def tally_columns(df):
    """Form 2 columns in a Tally CSV export. Every column that is not metadata, consent or the 18+ box is
    a message column, so this keeps working if a question title is reworded."""
    cols = list(df.columns)
    consent = next((c for c in cols if str(c).startswith(TALLY_CONSENT_PREFIX)), None)
    age = next((c for c in cols if str(c).startswith(TALLY_AGE_PREFIX)), None)
    text = [c for c in cols if c not in (consent, age) and str(c).strip().lower() not in TALLY_META]
    return text, consent, age


def clean(df, text_cols, source, salt, name_col=None, consent_col=None, age_col=None):
    """Return (kept, removed) data frames."""
    missing = [c for c in [*text_cols, name_col, consent_col, age_col] if c and c not in df.columns]
    if missing:
        raise SystemExit(f"Columns not found: {missing}. Use --list-columns.")
    kept, removed, seen = [], [], []
    for row_no, row in df.iterrows():
        if consent_col and not consent_ok(row[consent_col]):
            continue
        if age_col and not consent_ok(row[age_col]):
            continue
        name = str(row[name_col]).strip().lower() if name_col and pd.notna(row[name_col]) else ""
        rid = respondent_id(" ".join(name.split()) or f"{source}-row-{row_no}", salt)
        for col in text_cols:
            if pd.isna(row[col]) or not str(row[col]).strip():
                continue
            text = redact(" ".join(str(row[col]).split()))
            key = _key(text)
            reason = "junk" if is_junk(text) else "duplicate" if near_duplicate(key, seen) else None
            if reason:
                removed.append({"text": text, "respondent_id": rid, "reason": reason})
                continue
            seen.append(key)
            rec = dict.fromkeys(SCHEMA, "")
            rec.update(id=f"{source}-{len(kept) + 1:04d}", text=text, language=guess_language(text),
                       source=source, is_synthetic=0, respondent_id=rid)
            kept.append(rec)
    return pd.DataFrame(kept, columns=SCHEMA), pd.DataFrame(removed, columns=["text", "respondent_id", "reason"])


def annotator_sheet(kept):
    sheet = kept[["id", "text"]].copy()
    # stop Google Sheets or Excel from running a message as a formula
    sheet["text"] = sheet["text"].map(lambda t: "'" + t if t.startswith(("=", "+", "-", "@")) else t)
    for col in ("label", "scam_type", "is_hard_negative"):
        sheet[col] = ""
    return sheet


def write_xlsx(sheet, path):
    """Excel / Google Sheets file with dropdowns, so labels are typed the same way by everyone."""
    from openpyxl.styles import Alignment, PatternFill
    from openpyxl.worksheet.datavalidation import DataValidation
    with pd.ExcelWriter(path, engine="openpyxl") as w:
        sheet.to_excel(w, index=False, sheet_name="label")
        ws = w.sheets["label"]
        for col, width in zip("ABCDE", (12, 90, 12, 18, 18)):
            ws.column_dimensions[col].width = width
        for row in ws.iter_rows(min_row=2):
            row[1].alignment = Alignment(wrap_text=True, vertical="top")
            for c in row[2:]:
                c.fill = PatternFill("solid", fgColor="FFF8DC")
        n = len(sheet) + 1
        for col, options in (("C", "scam,legit,unsure"), ("D", "prize,account_block,parcel_fee,wrong_transfer,fake_job,otp_theft,impersonation,other,promo"), ("E", "0,1")):
            dv = DataValidation(type="list", formula1=f'"{options}"', allow_blank=True)
            ws.add_data_validation(dv)
            dv.add(f"{col}2:{col}{n}")
        ws.freeze_panes = "C2"


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("input")
    ap.add_argument("--source", default="form1")
    ap.add_argument("--text-cols", nargs="+")
    ap.add_argument("--name-col", help="used only to group one person's messages, never saved")
    ap.add_argument("--consent-col")
    ap.add_argument("--tally", action="store_true",
                    help="Tally export of Form 2: finds the question, consent and 18+ columns by themselves")
    ap.add_argument("--list-columns", action="store_true")
    ap.add_argument("--out", default="data/interim")
    args = ap.parse_args()
    df = read_table(args.input)
    if args.list_columns:
        print("\n".join(df.columns))
        return
    age_col = None
    if args.tally:
        args.text_cols, args.consent_col, age_col = tally_columns(df)
        args.source = "form2" if args.source == "form1" else args.source
        print("Tally columns used:", args.text_cols, "| consent:", args.consent_col, "| 18+:", age_col)
        if not args.text_cols or not args.consent_col or not age_col:
            ap.error("could not find the Form 2 columns; run --list-columns and pass them by hand")
    if not args.text_cols:
        ap.error("--text-cols is required")
    kept, removed = clean(df, args.text_cols, args.source, get_salt(), args.name_col, args.consent_col, age_col)
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    kept.to_csv(out / f"{args.source}_clean.csv", index=False)
    removed.to_csv(out / f"{args.source}_removed_review.csv", index=False)
    for who in ("annotator1", "annotator2"):
        annotator_sheet(kept).to_csv(out / f"{args.source}_{who}.csv", index=False, encoding="utf-8-sig")
        write_xlsx(annotator_sheet(kept), out / f"{args.source}_{who}.xlsx")
    print(f"kept {len(kept)}, removed {len(removed)}, respondents {kept['respondent_id'].nunique()}")
    print("Now check names by hand and read the removed_review file.")


if __name__ == "__main__":
    main()
