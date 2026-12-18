import pandas as pd

from src.scamshield.audit import load, report
from src.scamshield.common import SCHEMA, mask_template, redact
from src.scamshield.prepare_form import clean
from src.scamshield.prepare_zenodo import convert


def test_redaction():
    out = redact("Call 0300-1234567 or +92 321 7654321, CNIC 35202-1234567-1, mail a.b@x.com")
    assert out == "Call <PHONE> or <PHONE>, CNIC <CNIC>, mail <EMAIL>"
    assert redact("Your OTP is 4821") == "Your OTP is <CODE>"
    assert redact("Rs 25000 jeetain http://win.xyz/id=03001234567") == "Rs 25000 jeetain http://win.xyz/id=03001234567"


def test_template_mask():
    assert mask_template("Rs 500 sent via Easypaisa") == mask_template("Rs 9,000 sent via JazzCash")


def test_form_cleaning():
    df = pd.DataFrame({
        "Name": ["Test Person", "test  person", "Other"],
        "Batch": ["x", "y", "z"],
        "M1": ["Aap ka inaam nikla hai jaldi call karein", "kal class hai kya", "aaaa aaaa"],
        "M2": ["Aap ka inaam nikla hai jaldi call karein!", None, "Mera number 03001234567 hai"],
    })
    kept, removed = clean(df, ["M1", "M2"], "form1", b"salt", name_col="Name")
    assert list(kept.columns) == SCHEMA
    assert len(kept) == 3 and sorted(removed["reason"]) == ["duplicate", "junk"]
    assert kept["respondent_id"].nunique() == 2
    assert "<PHONE>" in kept["text"].iloc[-1]
    assert "Test Person" not in kept.to_csv()


def test_zenodo_and_audit():
    df = pd.DataFrame({"Raw_text": ["You received Rs 10", "You received Rs 20", "Inaam jeeta hai"],
                       "Label": ["0", "0", "1"]})
    out = convert(df)
    assert list(out["label"]) == ["legit", "legit", "scam"]
    assert out["template_id"].nunique() == 2
    assert "2 templates" in report(out)


def test_audit_two_files(tmp_path):
    df = pd.DataFrame({"Raw_text": ["You received Rs 10", "Inaam jeeta hai"], "Label": ["0", "1"]})
    convert(df).to_csv(tmp_path / "a.csv", index=False)
    convert(df).to_csv(tmp_path / "b.csv", index=False)
    assert "Total rows: 4" in report(load([tmp_path / "a.csv", tmp_path / "b.csv"]))
