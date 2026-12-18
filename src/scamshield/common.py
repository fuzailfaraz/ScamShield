"""Shared schema, PII redaction, language guess and template masking."""
import re
from pathlib import Path

import pandas as pd

SCHEMA = ["id", "text", "label", "scam_type", "language", "source", "is_synthetic", "template_id",
          "respondent_id", "is_hard_negative", "split", "annotator_1", "annotator_2"]

URL = re.compile(r"(?i)\b(?:https?://|www\.)\S+|\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|net|org|pk|xyz|top|info|online|site|ly|me)\b(?:/\S*)?")
EMAIL = re.compile(r"\b[\w.+-]+@[\w-]+\.[\w.-]+\b")
IBAN = re.compile(r"(?i)\bPK\d{2}[ -]?[A-Z]{4}(?:[ -]?\d){16}\b")
CNIC = re.compile(r"(?<!\d)\d{5}[- ]?\d{7}[- ]?\d(?!\d)")
PHONE = re.compile(r"(?<!\d)(?:\+92|0092|92|0)[ -]?3\d{2}[ -]?\d{3}[ -]?\d{4}(?!\d)")
LONG_NUMBER = re.compile(r"(?<!\d)\d(?:[ -]?\d){9,}(?!\d)")
OTP_CODE = re.compile(r"(?i)(\b(?:otp|pin|code|password)\b(?:\s+(?:is|hai|:))?\s*[:\-]?\s*)\d{4,8}\b")


def redact(text: str) -> str:
    """Replace personal numbers and emails with placeholders. URLs are left as they are.
    Real names cannot be found reliably: check them by hand."""
    parts, last = [], 0
    for m in URL.finditer(text):
        # an email's domain also looks like a URL, so keep it inside the normal segment
        if m.start() > 0 and text[m.start() - 1] == "@":
            continue
        parts.append(_redact_plain(text[last:m.start()]))
        parts.append(m.group())
        last = m.end()
    parts.append(_redact_plain(text[last:]))
    return "".join(parts)


def _redact_plain(s: str) -> str:
    for pattern, token in ((EMAIL, "<EMAIL>"), (IBAN, "<IBAN>"), (PHONE, "<PHONE>"),
                           (CNIC, "<CNIC>"), (LONG_NUMBER, "<NUMBER>")):
        s = pattern.sub(token, s)
    return OTP_CODE.sub(r"\1<CODE>", s)


ROMAN_URDU = set("aap ap hai hain ka ki ke ko se mein main nahi nhi kar karo karein kare apka apki aapka aapki "
                 "kya kia kal aaj abhi jaldi paisay paise inaam inam mubarak bhai yaar gaya gya hua ho tha raha "
                 "rahi mujhe tum hum wala wali liye nikla bhej".split())
ENGLISH = set("the is are your you has have been to of and for with please dear account will be on at this "
              "from do not share".split())


def guess_language(text: str) -> str:
    """Rough heuristic, good enough for the audit only."""
    if re.search(r"[\u0600-\u06FF]", text):
        return "urdu_script"
    words = re.findall(r"[a-z']+", text.lower())
    ur, en = sum(w in ROMAN_URDU for w in words), sum(w in ENGLISH for w in words)
    if ur and en >= 2:
        return "mixed"
    if ur:
        return "roman_urdu"
    return "english" if en else "unknown"


BRANDS = re.compile(r"(?i)\b(?:easy ?paisa|jazz ?cash|hbl|ubl|mcb|meezan|allied|bank al ?habib|al ?falah|nbp|"
                    r"sada ?pay|naya ?pay|upaisa|jazz|zong|ufone|telenor|daraz|tcs|leopards|bisp|jeeto pakistan)\b")


def mask_template(text: str) -> str:
    """Same pattern with different numbers or brands gives the same string."""
    t = URL.sub(" <url> ", str(text).lower())
    t = BRANDS.sub("<brand>", t)
    t = re.sub(r"\d+(?:[.,:/-]\d+)*", "<num>", t)
    return " ".join(re.sub(r"[^\w<>\s]", " ", t).split())


def read_table(path) -> pd.DataFrame:
    path = Path(path)
    if path.suffix.lower() in (".xlsx", ".xls"):
        return pd.read_excel(path, dtype=str)
    return pd.read_csv(path, dtype=str, encoding="utf-8-sig")
