"""One entry point for the API: rules alone, or rules + trained model (hybrid)."""
import json
import os

import numpy as np
import re
from pathlib import Path

from .content import ADVICE, FLAGS
from .normalizer import for_model, normalize
from .rules import WEIGHTS, analyze, scam_type

STOP = set("apka apki aapka aapki aap ap hai hain ka ki ke ko se mein me main is iss ye wo or aur to the a an of and you your for hoga hogi liye k".split())
DEFAULTS = {"model_weight": .6, "sus": 35, "scam": 70}
UR_NOTE = "اردو رسم الخط والے پیغام کی جانچ ابھی قابلِ اعتماد نہیں۔"
NOTE = {"en": "Urdu-script messages cannot be checked reliably yet.",
        "rur": "Urdu script wale message ki jaanch abhi bharosemand nahi.", "ur": UR_NOTE}


def high_risk(rules):
    """Combinations that must never be shown as safe, whatever the model says."""
    f = set(rules["flags"])
    if rules["awareness"]:
        return False
    return bool("asks_otp" in f
                or {"has_link", "account_threat"} <= f
                or ("parcel" in f and f & {"has_link", "asks_money"})
                or ("asks_money" in f and f & {"prize_bait", "job_bait", "wrong_transfer", "family_emergency"}))


class Predictor:
    def __init__(self, model_dir=None, use_normalizer=True):
        model_dir = Path(model_dir or os.getenv("MODEL_DIR", "models"))
        self.cfg, self.model, self.transformer = dict(DEFAULTS), None, None
        if (model_dir / "hybrid.json").exists():
            self.cfg.update(json.loads((model_dir / "hybrid.json").read_text()))
        if (model_dir / "fast.joblib").exists():
            import joblib  # load only files your own team trained
            self.model = joblib.load(model_dir / "fast.joblib")
        if os.getenv("TRANSFORMER_DIR"):
            from transformers import pipeline
            self.transformer = pipeline("text-classification", model=os.environ["TRANSFORMER_DIR"], top_k=None)

    @property
    def engine(self):
        return "transformer+rules" if self.transformer else "tfidf+rules" if self.model else "rules-only"

    def proba(self, texts):
        if self.transformer:
            out = self.transformer([normalize(t) for t in texts], truncation=True, max_length=128)
            return [next(x["score"] for x in r if x["label"] in ("scam", "LABEL_1")) for r in out]
        col = list(self.model.classes_).index(1)
        return self.model.predict_proba([for_model(t) for t in texts])[:, col].tolist()

    def combine(self, model_p, rule_score):
        if model_p is None:
            return round(rule_score * 100)
        w = self.cfg["model_weight"]
        return round((w * model_p + (1 - w) * rule_score) * 100)

    def word_weights(self, text):
        """LIME word weights for the model part, positive = pushes towards scam."""
        from lime.lime_text import LimeTextExplainer
        exp = LimeTextExplainer(class_names=["legit", "scam"], split_expression=r"\s+", random_state=0).explain_instance(
            text, lambda xs: np.array([[1 - p, p] for p in self.proba(xs)]), num_features=6,
            num_samples=100 if self.transformer else 500)
        return {w: s for w, s in exp.as_list() if s > 0.04 and w.lower().strip('.,!?') not in STOP and len(w) > 2}

    def predict(self, text: str, ui_lang="rur") -> dict:
        rules = analyze(text)
        flags = rules["flags"]
        model_p = self.proba([text])[0] if self.model or self.transformer else None
        score = self.combine(model_p, rules["score"])
        if high_risk(rules):
            score = max(score, self.cfg["sus"])
        verdict = "scam" if score >= self.cfg["scam"] else "suspicious" if score >= self.cfg["sus"] else "safe"
        spans = [(a, b, WEIGHTS[c], c) for c, ss in flags.items() for a, b in ss]
        if verdict != "safe":
            if model_p is not None:
                try:
                    for word, s in self.word_weights(text).items():
                        spans += [(m.start(), m.end(), min(1, s * 3), None) for m in re.finditer(re.escape(word), text, re.I)]
                except Exception:  # explanations are optional; keep the verdict
                    pass
        advice = list(ADVICE[ui_lang]["ok" if verdict == "safe" else "bad"])
        if len(re.findall(r"[\u0600-\u06FF]", text)) > len(re.findall(r"[A-Za-z]", text)):
            advice.insert(0, NOTE[ui_lang])
        return {
            "verdict": verdict, "score": score,
            "scam_type": "none" if verdict == "safe" else scam_type(flags),
            "flags": [
                {"code": c, "label_en": FLAGS[c][0], "label_rur": FLAGS[c][1], "label_ur": FLAGS[c][2]} for c in flags],
            "highlights": merge(text, spans),
            "advice": advice,
        }


def merge(text, spans):
    """Merge overlapping spans and convert to UTF-16 offsets, which is what JavaScript strings use."""
    out = []
    for a, b, w, code in sorted(spans, key=lambda x: x[:2]):
        codes = {code} - {None}
        if out and a < out[-1][1]:
            o = out[-1]
            out[-1] = [o[0], max(b, o[1]), max(w, o[2]), o[3] | codes]
        else:
            out.append([a, b, w, codes])
    u16 = lambda i: len(text[:i].encode("utf-16-le")) // 2
    return [{"start": u16(a), "end": u16(b), "weight": round(w, 2), "codes": sorted(c)} for a, b, w, c in out]
