from fastapi.testclient import TestClient

from api.main import app

c = TestClient(app)


def test_health():
    assert c.get("/health").json()["status"] == "ok"


def test_scam_response_matches_contract():
    r = c.post("/predict", json={"text": "Aap ka inaam nikla hai, fee 500 easypaisa karein jaldi", "ui_lang": "en"})
    j = r.json()
    assert r.status_code == 200 and j["verdict"] in ("scam", "suspicious")
    assert set(j) == {"verdict", "score", "scam_type", "flags", "highlights", "advice"}
    assert set(j["flags"][0]) == {"code", "label_en", "label_rur", "label_ur"}
    assert 0 <= j["score"] <= 100 and j["highlights"][0]["end"] > j["highlights"][0]["start"]


def test_safe():
    j = c.post("/predict", json={"text": "Your OTP is 4821. Never share it with anyone.", "ui_lang": "rur"}).json()
    assert j["verdict"] == "safe" and j["flags"] == [] and j["scam_type"] == "none"


def test_validation_does_not_echo_text():
    r = c.post("/predict", json={"text": "x" * 1001})
    assert r.status_code == 422 and "xxx" not in r.text
    assert c.post("/predict", json={"text": "hi there", "ui_lang": "fr"}).status_code == 422
    assert c.post("/predict", json={"text": "   \x00 "}).status_code == 422


def test_rate_limit():
    import api.main as m
    m.hits.clear(); m.LIMIT = 3
    codes = [c.post("/predict", json={"text": "hello there"}).status_code for _ in range(5)]
    assert codes[:3] == [200] * 3 and codes[3] == 429
    m.LIMIT = 30; m.hits.clear()


def test_report_disabled_by_default_and_redacts(tmp_path, monkeypatch):
    import api.main as m
    assert c.post("/report", json={"text": "hello there"}).status_code == 503
    monkeypatch.setattr(m, "REPORT_FILE", str(tmp_path / "r.jsonl"))
    monkeypatch.setattr(m, "ADMIN_TOKEN", "secret")
    assert c.post("/report", json={"text": "call 0300-1234567 now"}).status_code == 200
    assert "0300" not in (tmp_path / "r.jsonl").read_text()
    assert c.get("/admin/export").status_code == 404
    assert "<PHONE>" in c.get("/admin/export", headers={"x-admin-token": "secret"}).json()["csv"]
