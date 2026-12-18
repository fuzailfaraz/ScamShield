import pytest

from src.scamshield.normalizer import normalize
from src.scamshield.predictor import Predictor

VARIANTS = [("inaam", "inaam"), ("inam", "inaam"), ("inaaam", "inaam"), ("enaam", "inaam"), ("paisay", "paise"),
            ("pese", "paise"), ("paisayyy", "paise"), ("nhi", "nahi"), ("nahin", "nahi"), ("apka", "aapka"),
            ("ap", "aap"), ("karen", "karein"), ("kren", "karein"), ("kro", "karo"), ("jldi", "jaldi"),
            ("jaldiii", "jaldi"), ("mobarak", "mubarak"), ("mubaarak", "mubarak"), ("btao", "batao"),
            ("batayen", "batayein"), ("abi", "abhi"), ("galti", "ghalti"), ("rha", "raha"), ("plz", "please"),
            ("msg", "message"), ("acount", "account"), ("lotry", "lottery"), ("easypesa", "easypaisa"),
            ("wapis", "wapas"), ("kurandazi", "qurandazi"), ("shukria", "shukriya"), ("jazcash", "jazzcash")]


@pytest.mark.parametrize("variant,canon", VARIANTS)
def test_variants(variant, canon):
    assert normalize(variant) == canon


def test_protects_urls_and_digits():
    assert normalize("Inam 50000 http://kro.xyz/aaaa") == "inaam 50000 http://kro.xyz/aaaa"


P = Predictor(model_dir="/nonexistent")


@pytest.mark.parametrize("text", [
    "Mubarak ho! Aap ka 50,000 ka inaam nikla hai. Fee ke liye 500 rupay easypaisa karein",
    "Aap ka bank account block ho jayega. Abhi apna OTP bhejein",
    "Apna 0.T.P jaldi s e n d karo warna account band",
    "Kisi ko mat batana, apna PIN mujhe batao foran",
    "Ghalti se 2000 rupay aap ke number pe chale gaye, jaldi wapas kar dein",
    "Ghar bethe rozana 3000 kamayein, registration fee 500 jama karwayein",
    "Your parcel is held. Pay delivery charges at http://tcs-track.xyz now",
])
def test_scams_are_not_safe(text):
    assert P.predict(text)["verdict"] != "safe"


@pytest.mark.parametrize("text", [
    "Your OTP is 4821. Never share it with anyone.",
    "Apna PIN ya OTP kisi ko na batayein. HBL",
    "Kal class kitne baje hai?",
    "You have received Rs 500 from Ali. TID 82731",
    "Mujhe call aayi ke inaam nikla hai, maine band kar di",
    "Bhai notes bhej do please",
])
def test_legit_are_safe(text):
    assert P.predict(text)["verdict"] == "safe"


def test_highlights_use_javascript_offsets():
    text = "🎉🎉 Mubarak inaam jeeta hai, fee bhejo"
    h = P.predict(text)["highlights"][0]
    raw = text.encode("utf-16-le")
    assert raw[h["start"] * 2:h["end"] * 2].decode("utf-16-le") in ("inaam", "jeeta hai")


@pytest.mark.parametrize("word", ["app", "main", "me", "he", "kiya", "link", "pass", "class"])
def test_leaves_ambiguous_or_english_words(word):
    assert normalize(word) == word


@pytest.mark.parametrize("text", [
    "Tap to win a free car today",
    "You have been selected for a free laptop scheme, claim now",
    "Apka parcel ruka hai, delivery ke liye 1500 transfer karein is account me",
    "Reward milega, 5 hazar jama karwayein",
])
def test_generic_gaps(text):
    assert P.predict(text)["verdict"] != "safe"


@pytest.mark.parametrize("text", [
    "Easypaisa: Aap ne successfully 12500 PKR transfer kar diye hain. Trx ID: 79762047.",
    "Salary credited Rs 65,000. Balance 71,200.",
    "Kal 3 baje class hai, 2 hazar wala notebook le ana",
    "You can win this game if you practice",
])
def test_no_new_false_alarms(text):
    assert P.predict(text)["verdict"] == "safe"
