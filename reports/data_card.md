# Data card (version 2)
| Source | What it is | Use |
|---|---|---|
| Form 1 | 149 volunteer-written messages (29 respondents); 143 settled `scam`/`legit`, 6 `unsure` excluded | train (`70`, excluding 3 rows from test respondents) and test (`70`) |
| Form 2 | 1,500 synthetic rows (`300` response IDs × `5` rows); 787 kept after cleaning (`546` scam, `241` legit; `is_synthetic = 1`) | training only |
| Zenodo | Siddiq, DOI 10.5281/zenodo.21810885, CC BY 4.0, 1,000 templated messages | `628` rows (templates capped at 5), training only |

## Labelling & disclosure
- **Form 1 annotators:** Two team members (Ali and Fuzail) initially labelled Form 1 independently (`kappa = 0.353` as labelled; `0.778` after mapping Fuzail's `unsure` for ordinary chat to `legit`).
- **Dispute & recheck settlement (AI-assisted, post-hoc):** Remaining disagreements, `unsure` items, and 3 rows where both annotators had originally agreed (`form1-0010`: `scam` -> `legit` promo; `form1-0052`: `legit` -> `unsure`; `form1-0053`: `scam` -> `unsure`) were settled with AI assistance in `data/interim/form1_resolved.csv` **after** initial model results on the test set had already been examined. `6` settled `unsure` rows are excluded; `3` non-test rows from respondents who also appear in `FROZEN_TEST.txt` (`form1-0033`, `form1-0057`, `form1-0059`) are excluded from training to prevent respondent leakage, leaving `70` train + `70` test.
- **Form 2 is synthetic (`is_synthetic = 1`):** `data/interim/form2_annotator_fuz.csv` matches the cleaned text and labels of the 1,500-row synthetic file (`numtoken`/`phonetoken`/`urltoken` slot-filled templates), with the `source` column removed. Cleaning drops `134` `unsure` rows, strips scam-only openings/endings, maps placeholder tokens to `<NUMBER>`/`<PHONE>`/`http://example.com`, and removes duplicates and near-copies of test messages (`787` rows kept, training only).
