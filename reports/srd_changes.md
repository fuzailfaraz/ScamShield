# Proposed SRD changes (checked 17 Dec 2026)
1. FR-06 and Appendix A: replace "FIA NR3C helpline" with NCCIA (National Cyber Crime Investigation
   Agency), helpline 1799. FIA's cybercrime wing was dissolved and moved to NCCIA in April 2025.
   - https://www.app.com.pk/?p=979591
   - https://dailytimes.com.pk/1311022/govt-launches-1799-cybercrime-helpline-for-fast-complaint-response/
   - Team to do: confirm 1799 on an official NCCIA page before release (only news reports checked).
2. PTA reporting by SMS to 9000 (sender number, space, message) is confirmed:
   https://complaint.pta.gov.pk/RegisterComplaint.aspx
3. Data risk to add in Section 11: a third-party inspection of the Zenodo file says all phishing rows are
   Roman Urdu and the English-looking rows are all legitimate (https://github.com/malaika-khan/scamsathi-).
   A model could learn "English = safe". Check with the audit script and add English scams in Form 2.
4. The Zenodo record page does not say whether messages were collected or written. State this in the data card.
5. FP target of 5%: with only about 50-70 legit test messages, one mistake moves the rate by about
   1.5-2 points. Report the raw counts and a confidence interval too.
