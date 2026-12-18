"""Scammer-style rewording: used for the adversarial test (E4) and for synthetic training data (DS-4)."""
import random
import re

SWAPS = {"inaam": "1naam", "otp": "O.T.P", "account": "acc0unt", "paise": "paisayyy", "send": "s end",
         "jaldi": "jaldiii", "block": "bl0ck", "pin": "P I N", "bank": "b@nk", "lottery": "l0ttery"}


def perturb(text: str, seed=0) -> str:
    rng = random.Random(f"{seed}:{text}")
    parts = re.split(r"(\s+)", text)
    for i, w in enumerate(parts):
        key = w.lower().strip(".,!?")
        if key in SWAPS:
            parts[i] = SWAPS[key]
        elif w.isalpha() and len(w) > 4 and rng.random() < .25:
            j = rng.randrange(1, len(w) - 1)
            parts[i] = w[:j] + w[j] * 3 + w[j + 1:] if rng.random() < .5 else w[:j] + w[j + 1:]
    return "".join(parts)
