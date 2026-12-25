"""Rule features. They run on the ORIGINAL text (before normalization) and return character spans.

Matching uses a 'view' of the text that undoes common obfuscation (O.T.P, 0tp, inaaam) while
remembering where every character came from, so highlights point at the original message."""
import re

from .common import PHONE, URL

LEET = {"0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "@": "a", "$": "s"}


def squash(s: str) -> str:
    return re.sub(r"([a-z])\1+", r"\1", s)


def view(text: str):
    """Return (view_string, index_map)."""
    low = [c.lower() if len(c.lower()) == 1 else c for c in text]
    for m in re.finditer(r"[a-zA-Z0-9@$]+", text):
        tok = m.group()
        if sum(c.isalpha() for c in tok) >= 2:
            for i in range(m.start(), m.end()):
                low[i] = LEET.get(low[i], low[i])
    drop = set()
    for m in re.finditer(r"(?<![a-z])(?:[a-z][ .\-_*]){2,}[a-z](?![a-z])", "".join(low)):
        drop.update(i for i in range(m.start(), m.end()) if not low[i].isalpha())
    out, idx = [], []
    for i, c in enumerate(low):
        if i in drop or (c.isalpha() and out and out[-1] == c):
            continue
        out.append(c)
        idx.append(i)
    return "".join(out), idx


def rx(*phrases):
    body = "|".join(squash(p).replace(" ", r"[\s\-]+") for p in phrases)
    return re.compile(rf"(?<![a-z])(?:{body})(?![a-z])")


CREDENTIAL = rx("otp", "pin", "cnic", "password", "passward", "cvv", "atm card", "card number", "verification code",
                "tasdeeqi code", "shanakhti card", "code")
REQUEST = rx("bhej(?:o|ein|en|in|do|den|dein)?", "bata(?:o|yein|yen|ein|en|do|den|dein|iye)?", "send", "share",
             "de do", "dein", "den", "enter", "confirm", "verify", "likh(?:o|ein)?", "forward", "submit", "provide",
             "reply", "darj kar(?:o|ein)?", "rabta kar\\w*", "call kar\\w*", "sms kar\\w*", "contact", "pin code dain")
NEGATED = rx("(?:never|do not|don'?t|dont) (?:share|send|tell|disclose|give|forward)",
             "(?:kisi|kisi bhi shakhs) (?:ko|se|ke sath) (?:(?:bhi|hargiz|kabhi) )?(?:share |shair )?(?:na|mat|nah) (?:share |shair )?(?:karein|karen|karo|kren|batayein|batayen|batao|dein|den|do|bhejein|bhejen|bhejo)?",
             "(?:share|send) (?:na|mat|nah) (?:karein|karen|karo|kren)",
             "(?:na|mat) (?:batayein|batayen|batao|batana|dein|den|bhejein|bhejen|bhejo|share karein|share karen|share karo)",
             "share (?:karne|karny) se (?:bachein|gurez)")
MONEY_VERB = rx("bhej(?:o|ein|en|do|den|dein|dijiye)", "transfer kar(?:o|ein|en|do|den|dein|dijiye|wa(?:o|ein|en))",
                "jama kar(?:wa)?(?:o|ein|en|yein)", "ada kar(?:o|ein|en)", "load kar(?:wa)?(?:o|ein|en)",
                "wapas (?:kar[\\s-]?)?(?:o|ein|en|do|den|dein|dijiye|bhej\\w*)", "de do", "deposit kar(?:o|ein|en|wa\\w*)",
                "(?:please|kindly|now|must|immediately|abhi) (?:send|transfer|pay|deposit)",
                "(?:send|transfer|pay|deposit) (?:me|us|now|rs|pkr|\\d)")
MONEY_NOUN = rx("\\d{3,}(?:,\\d{3})*", "lakh", "hazar", "hazaar", "rs", "pkr", "rupees", "rupay", "rupaye", "paise", "paisay", "paisa", "pese", "amount", "raqam",
                "fee", "fees", "charges", "balance", "load", "easypaisa", "jazzcash", "advance")

SIMPLE = {
    "urgency": rx("urgent(?:ly)?", "jaldi", "foran", "fauran", "abhi", "immediately", "aaj hi", "within \\d+ (?:hours?|minutes?)",
                  "\\d+ (?:ghante|ghanton|minute|mint) (?:mein|me|main|ke andar)", "last chance", "warna", "varna", "expire"),
    "prize_bait": rx("inaam", "inam", "lottery", "lucky draw", "qurandazi", "prize", "jackpot", "you (?:have )?won",
                     "(?:aap|ap) (?:ne )?jeet", "jeeta hai", "jeeto pakistan", "free (?:iphone|gift|recharge|mb|data)",
                     "muft", "bisp", "(?:click|tap) (?:here )?to (?:win|claim|get)", "chance to win", "to win (?:an? |the )?\\w+", "you (?:have )?(?:been )?(?:selected|chosen)", "free (?:laptop|car|gift|subscription|scheme|reward)", "reward", "benazir (?:income|kafalat)", "ehsaas program"),
    "pretends_authority": rx("state bank", "bisp", "benazir", "fia", "pta", "nadra", "fbr", "police", "bank manager",
                             "head ?office", "helpline", "customer (?:care|service)", "hbl", "ubl", "meezan", "mcb",
                             "jazz ?cash", "easy ?paisa", "army"),
    "contact_number": rx("(?:is|diye gaye|diye gye|given) number (?:par|pe|pr|per|on)", "number (?:par|pe|pr) (?:rabta|call|sms|message|msg|send|bhej)"),
    "account_threat": rx("(?:account|acc|acount|sim|card|wallet) (?:\\w+ ){0,4}hack", "hack (?:ho|hone|hogya|hogaya)", "(?:account|sim|card|number|wallet) (?:\\w+ ){0,3}(?:block|blocked|band|bund|suspend(?:ed)?|freeze|deactivate(?:d)?)",
                         "(?:block|band|bund|suspend) (?:ho|kar) (?:jaye ?g[aei]|diya (?:jaye ?ga|gaya))"),
    "job_bait": rx("ghar bethe", "ghar baithe", "work from home", "online (?:job|earning|kaam)", "part ?time (?:job|kaam)",
                   "daily (?:\\d+ )?(?:kama|earn|income)", "rozana (?:\\w+ ){0,2}kama", "registration fee", "job offer"),
    "parcel": rx("parcel", "courier", "delivery", "shipment", "customs?"),
    "wrong_transfer": rx("(?:ghalti|galti|ghalty|galty) (?:se|sy)", "by mistake", "wrong (?:transfer|number)"),
    "family_emergency": rx("(?:mera|yeh? mera) (?:naya|new) number", "(?:ami|ammi|abu|abbu|papa|mama|beta|bhai) (?:main|mein) (?:hoon|hun)",
                           "(?:accident|hospital|police) (?:\\w+ ){0,4}(?:paise|paisay|raqam)"),
}
AWARENESS = rx("fraud hai", "scam hai", "fake hai", "beware", "hoshiyar", "khabardar", "dhoka hai",
               "mujhe (?:\\w+ ){0,3}(?:call|message|msg|sms) (?:aya|aaya|ayi|aai|aayi|aaye)")

WEIGHTS = {"asks_otp": .75, "has_link": .35, "urgency": .2, "prize_bait": .55, "asks_money": .45,
           "pretends_authority": .2, "account_threat": .4, "job_bait": .5, "parcel": .2, "wrong_transfer": .5,
           "family_emergency": .45, "has_phone": .15, "contact_number": .25}


def analyze(text: str) -> dict:
    """Return {'flags': {code: [(start, end), ...]}, 'score': 0..1, 'awareness': bool}."""
    v, idx = view(text)
    flags: dict = {}

    def add(code, a, b):
        end = idx[b - 1] + 1
        while end < len(text) and text[end].isalpha() and text[end].lower() == text[end - 1].lower():
            end += 1  # view() drops doubled letters: highlight "call", not "cal"
        flags.setdefault(code, []).append((idx[a], end))

    for code, pat in SIMPLE.items():
        for m in pat.finditer(v):
            add(code, m.start(), m.end())
    for m in URL.finditer(text):
        flags.setdefault("has_link", []).append(m.span())
    for m in PHONE.finditer(text):
        flags.setdefault("has_phone", []).append(m.span())
    for m in re.finditer(r"<PHONE>", text):
        flags.setdefault("has_phone", []).append(m.span())

    # requests are judged sentence by sentence, after removing "never share ..." phrases
    for s in re.finditer(r"[^.!?\n۔]+", v):
        sent = NEGATED.sub(lambda m: "#" * len(m.group()), s.group())
        cred = list(CREDENTIAL.finditer(sent))
        if cred and REQUEST.search(sent):
            for m in [*cred, *REQUEST.finditer(sent)]:
                add("asks_otp", s.start() + m.start(), s.start() + m.end())
        verbs = list(MONEY_VERB.finditer(sent))
        if verbs and MONEY_NOUN.search(sent):
            for m in [*verbs, *MONEY_NOUN.finditer(sent)]:
                add("asks_money", s.start() + m.start(), s.start() + m.end())

    keep = 1.0
    for code in flags:
        keep *= 1 - WEIGHTS[code]
    score = 1 - keep
    if "parcel" in flags and ("asks_money" in flags or "has_link" in flags):
        score = 1 - (1 - score) * .5
    awareness = bool(AWARENESS.search(v)) and not {"has_link", "asks_otp"} & set(flags)
    if awareness:
        score *= .35
    return {"flags": flags, "score": score, "awareness": awareness}


def scam_type(flags) -> str:
    for code, name in (("wrong_transfer", "wrong_transfer"), ("parcel", "parcel_fee"), ("job_bait", "fake_job"),
                       ("prize_bait", "prize"), ("account_threat", "account_block"), ("asks_otp", "otp_theft"),
                       ("family_emergency", "impersonation")):
        if code in flags:
            return name
    return "other"
