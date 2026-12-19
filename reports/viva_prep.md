# Viva preparation: every member must be able to answer all of these
Data (Fuzail)
- Why split by respondent and by template, not by row? (A random split puts near-copies in train and test, so the score is inflated. Zenodo has 308 patterns in 1,000 messages and still scores F1 = 1.00 on every split.)
- What is a hard negative? Give two. (A genuine message with scam-like words: a bank OTP saying "do not share", a person describing a scam they received.)
- What is kappa and what did you get? Why is 0.70 the target?
- Why can the Zenodo data teach "English means safe"? (All 228 English messages are legit.) How did you check for it?
- How did you protect privacy? (Name and batch dropped, redaction, salted respondent ids, no private data in the repo.)
Models (Ali, Ahmed)
- Why TF-IDF with character n-grams for Roman Urdu? (Spelling varies, so character pieces generalize across inaam / inam / inaaam.)
- What does the normalizer do, and what does it deliberately not touch? (URLs, digits, placeholders, and ambiguous words like "app" and "main".)
- Why run the rules on the original text before normalization? (So obfuscation such as O.T.P is seen.)
- How is the hybrid tuned, and why on validation only? Why punish false alarms twice?
- What did E1 vs E2 show? What did E3 and E4 show, and are the differences bigger than the noise at this test size?
- Why XLM-RoBERTa, and why is the fast model the default on a free host?
- How does LIME work in one sentence? Why filter common words from the highlights?
Product (Fuzail, Ahmed)
- What does the API return, and why are highlight offsets in JavaScript (UTF-16) units?
- What happens if the server is down or slow? (Friendly error state, retry button, mock mode.)
- Why is nothing stored? What does the opt-in report do?
Honesty (everyone)
- Name three limitations and one result you would not trust, and say why.
- What would you do with another month?
