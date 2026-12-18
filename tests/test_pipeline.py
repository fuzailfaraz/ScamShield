import pandas as pd

from src.scamshield.build_dataset import cohen_kappa, split_form, split_zenodo
from src.scamshield.common import SCHEMA
from src.scamshield.train import models, prep, tune_hybrid


def fake(n=40):
    rows = []
    for i in range(n):
        scam = i % 2 == 0
        rows.append({**dict.fromkeys(SCHEMA, ""), "id": f"f{i}", "respondent_id": f"R{i // 4}", "source": "form1",
                     "label": "scam" if scam else "legit",
                     "text": "inaam nikla fee bhejo jaldi otp" if scam else "kal class hai bhai notes do"})
    return pd.DataFrame(rows)


def test_kappa():
    assert cohen_kappa(["a", "b", "a", "b"], ["a", "b", "a", "b"]) == 1
    assert cohen_kappa(["a", "b", "a", "b"], ["b", "a", "b", "a"]) == -1


def test_respondent_never_in_two_splits():
    f = fake()
    f["split"] = split_form(f)
    assert f.groupby("respondent_id").split.nunique().max() == 1
    assert set(f.split) >= {"test", "train"}


def test_template_never_in_two_splits_and_capped():
    z = pd.DataFrame({"id": range(60), "template_id": [f"T{i % 6}" for i in range(60)], "label": "scam"})
    out = split_zenodo(z, cap=5)
    assert out.groupby("template_id").split.nunique().max() == 1
    assert out.groupby("template_id").size().max() <= 5
    assert "test" not in set(out.split)


def test_train_and_tune():
    f = fake()
    y = (f.label == "scam").astype(int)
    m = models()["logreg"].fit(prep(f), y)
    p = m.predict_proba(prep(f))[:, 1]
    cfg = tune_hybrid(p, p, y.values)
    assert cfg["sus"] < cfg["scam"]
