"""Bilingual labels and advice. Helpline values come from web/config/helplines.json."""
import json
from pathlib import Path

_cfg = Path(__file__).resolve().parents[2] / "web" / "config" / "helplines.json"
HELP = json.loads(_cfg.read_text(encoding="utf-8")) if _cfg.exists() else {
    "pta_sms": {"short_code": "9000"}, "nccia": {"helpline": "1799"}}
PTA, NCCIA = HELP["pta_sms"]["short_code"], HELP["nccia"]["helpline"]

FLAGS = {
    "asks_otp": ("Asks for OTP, PIN or CNIC", "OTP / PIN / CNIC maang raha hai", "او ٹی پی، پن یا شناختی کارڈ مانگ رہا ہے"),
    "has_link": ("Has a link", "Is mein link hai", "اس میں لنک ہے"),
    "urgency": ("Creates urgency", "Jaldi machwa raha hai", "جلدی مچا رہا ہے"),
    "prize_bait": ("Prize bait", "Inaam ka laalach", "انعام کا لالچ"),
    "asks_money": ("Asks you to send money", "Paise bhejne ko keh raha hai", "پیسے بھیجنے کو کہہ رہا ہے"),
    "pretends_authority": ("Names a bank or authority", "Bank ya sarkari idaray ka naam le raha hai", "بینک یا سرکاری ادارے کا نام لے رہا ہے"),
    "account_threat": ("Threatens to block you", "Account / SIM band karne ki dhamki", "اکاؤنٹ یا سم بند کرنے کی دھمکی"),
    "job_bait": ("Easy job or earning offer", "Ghar bethe kamai ka jhansa", "گھر بیٹھے کمائی کا جھانسہ"),
    "parcel": ("Mentions a parcel", "Parcel ki baat", "پارسل کا ذکر"),
    "wrong_transfer": ("'Sent by mistake' story", "'Ghalti se paise gaye' wali kahani", "غلطی سے پیسے جانے کی کہانی"),
    "family_emergency": ("May be posing as family", "Ghar wala ban kar baat", "گھر والا بن کر بات"),
    "contact_number": ("Tells you to contact a number", "Is number pe rabta karne ko keh raha hai", "اس نمبر پر رابطہ کرنے کو کہہ رہا ہے"),
    "has_phone": ("Asks you to use a phone number", "Phone number diya hai", "فون نمبر دیا گیا ہے"),
}
ADVICE = {
    "en": {"bad": ["Do not click links or call numbers in the message.", "Never share an OTP, PIN or CNIC.",
                   "Do not send money. Check with the company on its official number.",
                   f"Report to PTA: send '<sender number> <message>' to {PTA}.", f"Money lost? Call your bank and NCCIA on {NCCIA}."],
           "ok": ["No strong warning signs found, but this is not a guarantee.", "Never share your OTP or PIN with anyone."]},
    "rur": {"bad": ["Link pe click ya number pe call mat karna.", "OTP, PIN ya CNIC kisi ko mat do.",
                    "Paise mat bhejo. Company ke official number se confirm karo.",
                    f"PTA ko report karo: '<sender number> <message>' {PTA} pe bhejo.", f"Paise chale gaye? Bank aur NCCIA {NCCIA} pe call karo."],
            "ok": ["Koi bara red flag nahi mila, lekin ye guarantee nahi.", "OTP ya PIN phir bhi kisi ko mat do."]},
    "ur": {"bad": ["لنک پر کلک یا نمبر پر کال نہ کریں۔", "او ٹی پی، پن یا شناختی کارڈ نمبر کسی کو نہ دیں۔",
                   "پیسے نہ بھیجیں۔ کمپنی کے سرکاری نمبر سے تصدیق کریں۔",
                   f"پی ٹی اے کو رپورٹ کریں: بھیجنے والے کا نمبر اور پیغام {PTA} پر بھیجیں۔", f"رقم ضائع ہو گئی؟ بینک اور این سی سی آئی اے {NCCIA} پر کال کریں۔"],
           "ok": ["کوئی بڑی علامت نہیں ملی، لیکن یہ ضمانت نہیں۔", "او ٹی پی یا پن کسی کو نہ دیں۔"]},
}
