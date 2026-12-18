# Data card (fill counts from reports/audit.md)
| Source | What it is | Use |
|---|---|---|
| DS-1 Form 1 | 155 volunteer-written statements, 31 people | train/val/test (by respondent) |
| DS-2 Zenodo | Siddiq, DOI 10.5281/zenodo.21810885, CC BY 4.0, 1,000 messages, templated | train/val only, templates capped |
| DS-3 Form 2 | real received messages (to collect) | train/val/test |
| DS-5 Daraz | review vocabulary | normalizer only |
Provenance of Zenodo messages (collected or written) is not stated on its record page.
Privacy: names and batch dropped, phone/CNIC/account numbers and emails redacted, respondent ids are salted hashes.
Splits: by respondent (form) and by template (Zenodo). Test set frozen once in `data/processed/FROZEN_TEST.txt`.
