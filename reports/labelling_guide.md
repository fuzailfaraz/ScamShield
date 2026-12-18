# Labelling guide (one page)
Question for every message: **Is it trying to deceive someone into giving money, credentials/OTP/PIN/CNIC, or clicking a link?**

- **scam**: yes, through urgency, fake prize or fake authority.
- **legit**: genuine alert or receipt, normal chat, warning about scams, honest advert (scam_type = promo).
- **unsure**: a third person decides; if still unclear it stays out of the test set.

scam_type for scams: prize, account_block, parcel_fee, wrong_transfer, fake_job, otp_theft, impersonation, other.

is_hard_negative = 1 when the message is legit but has scam-like words.

Examples below are made up for this guide.
| Message | Label | Note |
|---|---|---|
| Mubarak! Aap ka 50,000 ka inaam nikla hai, fee bhej dein | scam | prize |
| Aap ka account band ho jayega, apna OTP abhi batayein | scam | account_block |
| Ghalti se 2000 aap ke Easypaisa pe chale gaye, wapas kar dein | scam | wrong_transfer |
| Your OTP is 4821. Never share it with anyone. | legit | hard negative |
| Mujhe aaj call aayi ke inaam nikla hai, main ne band kar di | legit | hard negative |
| Daraz sale! Aaj 40% off, app dekhein | legit | promo |
| Kal class kitne baje hai? | legit | chat |

Rules: label alone, do not look at the other person's sheet. Label what the text says, not what you guess
about the sender. The volunteer-written "scam-like" statements are labelled by the same question.
