# Data audit

Total rows: 1936

## source x label

| source | legit | scam | unsure | All |
|---|---|---|---|---|
| form1 | 73 | 70 | 6 | 149 |
| form2 | 241 | 546 | 0 | 787 |
| zenodo | 595 | 405 | 0 | 1000 |
| All | 909 | 1021 | 6 | 1936 |

## source x scam_type

| source | (unlabelled) | account_block | bank_otp | fake_job | free | govt | hack | impersonation | job | loan | lottery | notification | other | otp_theft | parcel | parcel_fee | personal | prize | promo | sim | wallet | wrong_transfer | All |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| form1 | 75 | 9 | 0 | 4 | 0 | 0 | 0 | 5 | 0 | 0 | 0 | 0 | 4 | 6 | 0 | 5 | 0 | 35 | 4 | 0 | 0 | 2 | 149 |
| form2 | 0 | 0 | 67 | 0 | 67 | 59 | 63 | 0 | 30 | 35 | 89 | 41 | 0 | 0 | 49 | 0 | 200 | 0 | 0 | 34 | 53 | 0 | 787 |
| zenodo | 1000 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1000 |
| All | 1075 | 9 | 67 | 4 | 67 | 59 | 63 | 5 | 30 | 35 | 89 | 41 | 4 | 6 | 49 | 5 | 200 | 35 | 4 | 34 | 53 | 2 | 1936 |

## language x label

| language | legit | scam | unsure | All |
|---|---|---|---|---|
| (unlabelled) | 241 | 546 | 0 | 787 |
| english | 231 | 12 | 1 | 244 |
| mixed | 79 | 126 | 1 | 206 |
| roman_urdu | 341 | 332 | 4 | 677 |
| unknown | 17 | 5 | 0 | 22 |
| All | 909 | 1021 | 6 | 1936 |

## Templates

1110 templates; largest 101 rows; 1415 rows left after a cap of 5 per template.

## Respondents

315


## Version 2 dataset notes
- `form1`: 149 cleaned messages (29 respondents); 6 settled `unsure` excluded and 3 messages from test respondents excluded from training to prevent respondent leakage, leaving 70 train + 70 test in `data/processed/messages_v2.csv`.
- `form2`: 1500 raw rows (`300` response IDs x `5` rows), all synthetic slot-filled templates (`is_synthetic = 1`); 787 unique-template scam/legit rows kept in training only (never in val or test).
- `zenodo`: 1,000 rows (`308` masked templates in raw/audit, `628` rows after template cap of 5 in training only).
