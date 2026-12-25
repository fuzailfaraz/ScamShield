from fastapi.testclient import TestClient

import api.main as m
from src.scamshield.predictor import Predictor, high_risk
from src.scamshield.rules import analyze


class Quiet(Predictor):  # a model that is sure everything is legit
    def proba(self, texts):
        return [0.0] * len(texts)

    def word_weights(self, text):
        return {}


P = Quiet(model_dir="/nonexistent")
P.model = True
P.cfg.update(model_weight=.7, sus=55, scam=65)


def test_high_risk_is_never_safe():
    for t in ["Apna OTP bhejein", "Your account is blocked, open http://x.xyz",
              "Parcel ruka hai, fee jama karein: http://t.xyz"]:
        assert P.predict(t)["verdict"] == "suspicious", t
    assert not high_risk(analyze("Apna OTP kisi ko na batayein"))
    assert P.predict("Kal class hai")["verdict"] == "safe"


def test_highlight_keeps_double_letters_and_codes():
    t = "Number par call karein aur OTP batayein"
    h = P.predict(t)["highlights"]
    assert "Number par call" in [t[a:b] for a, b in analyze(t)["flags"]["contact_number"]]
    assert any("contact_number" in x["codes"] for x in h)


def test_faked_forwarded_ip_does_not_bypass_limit(monkeypatch):
    m.hits.clear()
    monkeypatch.setattr(m, "LIMIT", 3)
    c = TestClient(m.app)
    codes = [c.post("/predict", json={"text": "hi there"},
                    headers={"x-forwarded-for": f"1.1.1.{i}, 9.9.9.9"}).status_code for i in range(5)]
    m.hits.clear()
    assert codes[-1] == 429
