# Scam Shield: Detecting Roman Urdu Scam Messages (draft)
Fuzail, Ali, Ahmed. NLP course project. Draft written 19 Dec 2026. Every `[FILL]` must be replaced with a real number from the final run. Edit the text so that it sounds like your own writing.

## 1. Introduction
SMS and WhatsApp scams in Pakistan (fake prizes, "your account will be blocked", parcel fees, wrong transfers, fake jobs) are mostly written in Roman Urdu: Urdu in Latin letters with no standard spelling (inaam, inam, inaaam). Most spam filters are built for English. We built Scam Shield, which classifies a pasted message as Scam, Suspicious or Safe, gives a 0-100 risk score, highlights risky words, lists red flags and tells the user what to do next. Research questions:
1. Does a model trained on a public, templated dataset work on messages written by other people? (E1)
2. Does mixing in our own data help, and by how much? (E2)
3. Does spelling normalization help? (E3)
4. How easily does simple rewording by a scammer break the system? (E4)
5. How often does it raise a false alarm on genuine bank alerts and chat? (E5)

## 2. Data
| Source | Size | Notes |
|---|---|---|
| Form 1 (our classmates) | 149 messages after cleaning, 29 respondents [FILL final] | volunteer-written, not received messages |
| Form 2 | [FILL] | real received messages, WhatsApp-style, English scams |
| Zenodo Roman Urdu phishing SMS (Siddiq, DOI 10.5281/zenodo.21810885, CC BY 4.0) | 1,000 (595 legit, 405 phishing) | only 308 distinct patterns after masking numbers; all legit messages are transactional alerts |
Audit findings we must state: (a) Zenodo is highly templated, and a model scores F1 = 1.00 on it even with a template-wise split, so Zenodo alone says nothing about generalization; (b) every English message in Zenodo is legit (228 of 228), so a model can learn "English means safe". Our English form scams test exactly this.
Privacy: names and batch dropped, phone, CNIC, account numbers and emails redacted, respondent ids are salted hashes, no private data in the public repo.
Labelling: two members label each form message independently (scam, legit, unsure); a third settles disagreements; unsure messages are kept out of the test set. Cohen's kappa = [FILL] (target 0.70).
Splitting: by respondent (form) and by template (Zenodo), never by row. Zenodo templates are capped at 5 messages in training. About half the form respondents form a frozen test set of [FILL] messages, evaluated once. Synthetic data is never in validation or test.

## 3. Method
- Rule features (`rules.py`): OTP/PIN/CNIC requests, links, urgency, prize bait, money requests, account threats, fake jobs, parcel fees, "sent by mistake", family-emergency stories. They run on the original text, undo simple obfuscation (O.T.P, 0tp) and treat "never share your OTP" as a non-request.
- Normalizer (`normalizer.py`): variant dictionary (hand-written, plus pairs learned from Zenodo raw/normalized text) with an edit-distance fallback. URLs, digits and placeholders are protected. Ambiguous words ("app", "main", "me", "he") are left alone.
- Models: TF-IDF (word and character n-grams) with Naive Bayes, Logistic Regression, Linear SVM; XLM-RoBERTa base fine-tuned (lr 2e-5, batch 16, max length 128, 3 epochs, 2 seeds) [FILL if run].
- Hybrid: weighted sum of the model probability and the rule score. The weight and the two thresholds are tuned on validation data only, and the tuning punishes false alarms twice as much as misses.
- Explanation: rule flags with bilingual labels, plus LIME word weights for the model part.
- System: FastAPI service (`/predict`, `/health`, rate limiting, no text logging) and a mobile-first React web app with English, Roman Urdu and Urdu script, a Scam ya Safe game and a Learn tab.

## 4. Experiments and results
Fill from `reports/experiments.json` after the single final run. Report mean +- spread over seeds, and raw counts next to every rate.
| Experiment | Scam recall | Precision | F1 | False alarm rate | n |
|---|---|---|---|---|---|
| E1 train on Zenodo, test on form | [FILL] | | | | |
| E2 train on both, test on held-out respondents | [FILL] | | | | |
| E3 normalizer off | [FILL] | | | | |
| E4 recall on reworded scams (clean vs reworded) | [FILL] | | | | |
| Hybrid as deployed | [FILL] | | | | |
| Rules only | [FILL] | | | | |
Also give: confusion matrices, the 20 most common mistakes with a reason for each (error analysis), and the false-alarm list from E5.
Honesty notes to keep in the text: with about 50-70 legit test messages, one mistake moves the false-alarm rate by 1.5-2 points, so give a confidence interval; the 5% target is an aim, not a promise; the E1 and E2 gap is a result even if it looks bad.
Provisional run (19 Dec, labels by Claude, 75 test messages, NOT for the report): E1 recall 0.76, false alarms 0.11; E2 recall 0.82, false alarms 0.03. Replace with the real run.

## 5. Web app and usability
Describe the five screens and the privacy design (nothing stored or logged, no trackers, share card without the message text). Usability test: [FILL n] students, five tasks, completion rate [FILL], rating [FILL] (kit in `usability_test.md`). Phones tested: [FILL].

## 6. Limitations and ethics (rewrite in your own words)
- Most form messages are volunteer-written, so they look like what students think a scam looks like, not what scammers actually send. Form 2 helps but does not fully fix this.
- Small data. Results on a test set of [FILL] messages have wide error bars.
- Zenodo is templated and has no English scams, so the model may under-flag English scams.
- Rules are hand-written and were tuned on a small set of examples. New scam styles will be missed.
- A scammer who reads the rules can reword around them. E4 measures only simple tricks.
- Urdu script is not used as model input, only for the interface.
- The app reduces risk but cannot guarantee that a message is safe. A "Safe" verdict is not a promise.
- Helpline details can change. We verified PTA 9000 and NCCIA 1799 on [FILL date and source].
- No real person is named in outputs. Dataset licences are respected (CC BY 4.0 credit is shown in the app).

## 7. Conclusion
[FILL after results: what worked, what did not, what we would do with more time, for example: more real messages, a larger test set, Urdu script input, a feedback loop from the report button.]

## References
- Siddiq, G. Roman Urdu Phishing SMS Dataset for Smishing Detection Research. Zenodo, DOI 10.5281/zenodo.21810885, CC BY 4.0.
- Add only the papers you have actually read: XLM-RoBERTa (Conneau et al., 2020), LIME (Ribeiro et al., 2016), scikit-learn. Check each reference yourself before citing.
