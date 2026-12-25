# Demo script (about 5 minutes)
Setup before you start: open the app once so the free server is awake, check `/health`, keep a second tab with mock mode (`VITE_USE_MOCK=true`) as a backup, and use a phone or a 360 px browser window.

1. (30 s) Problem: "Ammi gets 'your account will be blocked' SMS. Hamza gets lucky-draw messages. Most filters only understand English."
2. (60 s) Live check of a scam: tap "Parcel fee". Show the scanning effect, the Scam-o-meter, the highlighted words (tap one), the red-flag chips and the PTA 9000 and NCCIA 1799 steps.
3. (45 s) Live check of a genuine message: paste `Your OTP is 4821. Never share it with anyone.` It should say Safe. Explain: rules treat "never share" as a warning, not a request. This is the false-alarm problem.
4. (30 s) Show the privacy line and the Share button (the card has no message text).
5. (45 s) Switch to Urdu script and show the right-to-left layout. Play two cards of Scam ya Safe.
6. (60 s) Honest results slide: E1 vs E2 gap, false-alarm rate with counts, the limitations (small data, volunteer-written messages, Zenodo is templated).
7. (30 s) Close: "It reduces risk. It cannot guarantee safety."

If the API is down: switch to the mock tab and say so. If asked "is this real AI?": the verdict is a hybrid of hand-written rules and a trained TF-IDF Logistic Regression model (XLM-RoBERTa was not run yet).
Do not paste a message that contains real names or numbers on screen.
