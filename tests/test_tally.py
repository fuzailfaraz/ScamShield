import pandas as pd
from scamshield.prepare_form import clean, consent_ok, tally_columns


def _df():
    return pd.DataFrame({
        "Submission ID": ["a", "b", "c", "d"],
        "Submitted at": ["x"] * 4,
        "Main ijazat deta/deti hoon ke meri details": ["true", "true", "false", None],
        "Meri umar 18 saal ya zyada hai.": ["true", "false", "true", "true"],
        "Message yahan paste karein": ["Aap ka account block ho gaya link par click karein", "under age", "no consent", "blank consent"],
        "Optional": ["You have been selected to win a free laptop", "", "", ""],
    })


def test_tally_columns_found():
    text, consent, age = tally_columns(_df())
    assert text == ["Message yahan paste karein", "Optional"]
    assert consent.startswith("Main ijazat") and age.startswith("Meri umar")


def test_consent_and_age_gate():
    df = _df()
    text, consent, age = tally_columns(df)
    kept, _ = clean(df, text, "form2", b"salt", consent_col=consent, age_col=age)
    assert len(kept) == 2
    assert kept["respondent_id"].nunique() == 1  # both messages from the same row


def test_consent_values():
    assert consent_ok("true") and consent_ok("Yes") and not consent_ok("false") and not consent_ok(None)
