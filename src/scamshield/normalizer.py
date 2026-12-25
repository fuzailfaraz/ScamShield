"""Map Roman Urdu spelling variants to one form. URLs, digits and <PLACEHOLDERS> are never changed."""
import json
import re
from pathlib import Path

from .common import PHONE, URL

VARIANTS = {
    "inaam": "inam inaaam enaam enam innam", "paise": "paisay pese paisy pesay paisey paisee",
    "nahi": "nahin nhi nai nahe ni", "hai": "hay hy haii", "hain": "hein hen hyn",
    "aap": "ap aapp", "aapka": "apka apkaa aapkaa", "aapki": "apki", "karein": "karen kren krein karain",
    "karo": "kro kroo karoo", "jaldi": "jldi jaldee jaldy", "mubarak": "mubark mobarak mubaarak mubarik",
    "bhejein": "bhejen bhjein bhejain", "bhejo": "bhjo bhaijo", "batayein": "batayen btayein btayen bataein",
    "batao": "btao btaoo", "abhi": "abi abhe abhii", "ghalti": "galti ghalty galty glti",
    "raha": "rha", "rahi": "rhi", "kya": "kia kyaa", "mein": "mn", "liye": "lye lia liay liyay",
    "shukriya": "shukria shukrya", "qurandazi": "kurandazi quraandazi qurandaazi", "account": "acount acc akount accont",
    "block": "blok blocked", "number": "numbr nmbr no.", "message": "msg mesage messege", "please": "plz pls plzz",
    "bank": "bnk", "lottery": "lotry lottry lotery", "easypaisa": "easypesa easypasa ezypaisa easypaysa",
    "jazzcash": "jazcash jazzkash", "rupay": "rupaye rupy rupey", "muft": "mft muftt", "wapas": "wapis wapiss vapas",
}
CANON = {v: k for k, vs in VARIANTS.items() for v in vs.split()}
_zen = Path(__file__).with_name("variants_zenodo.json")
if _zen.exists():  # learned from Zenodo raw/normalized pairs (build_variants.py); hand-written entries win
    for _v, _c in json.loads(_zen.read_text(encoding="utf-8")).items():
        CANON.setdefault(_v, CANON.get(_c, _c))
PROTECTED = re.compile(rf"({URL.pattern[4:]}|<[A-Z]+>|\S*\d\S*)", re.I)


def _squash(w: str) -> str:
    return re.sub(r"([a-z])\1{2,}", r"\1", w)


def _one_edit(a: str, b: str) -> bool:
    if abs(len(a) - len(b)) > 1 or a == b:
        return False
    i = 0
    while i < min(len(a), len(b)) and a[i] == b[i]:
        i += 1
    if len(a) == len(b):
        return a[i + 1:] == b[i + 1:] or (a[i:i + 2] == b[i:i + 2][::-1] and a[i + 2:] == b[i + 2:])
    short, long = sorted((a, b), key=len)
    return short[i:] == long[i + 1:]


class Normalizer:
    def __init__(self, vocab_file="data/processed/daraz_vocab.csv"):
        self.known = set(VARIANTS)
        if Path(vocab_file).exists():
            self.known |= {l.split(",")[0] for l in Path(vocab_file).read_text(encoding="utf-8").splitlines()[1:]}
        self.fuzzy = [w for w in VARIANTS if len(w) >= 5]

    def word(self, w: str) -> str:
        cands = (w, _squash(w), re.sub(r"([a-z])\1+", r"\1", w)) if len(w) >= 5 else (w, _squash(w))
        for cand in cands:
            if cand in CANON:
                return CANON[cand]
            if cand in VARIANTS:
                return cand
        w = _squash(w)
        if w in self.known or len(w) < 5:
            return w
        hits = [c for c in self.fuzzy if c[0] == w[0] and _one_edit(w, c)]
        return hits[0] if len(hits) == 1 else w

    def __call__(self, text: str) -> str:
        parts = PROTECTED.split(str(text))
        for i in range(0, len(parts), 2):  # odd items are protected
            parts[i] = re.sub(r"[a-z]+", lambda m: self.word(m.group()), parts[i].lower())
        return " ".join("".join(parts).split())


normalize = Normalizer()


def for_model(text: str) -> str:
    """Model input: links and phone numbers become placeholders, so the model cannot memorise them."""
    t = URL.sub(" <url> ", normalize(text))
    return " ".join(PHONE.sub(" <PHONE> ", t).split())
