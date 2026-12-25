# Deploy guide

## A. API on Hugging Face Spaces (free)
1. huggingface.co > New Space > SDK **Docker** > Blank > Public or Private > name it, e.g. `scamshield-api`.
2. Clone the Space (it is a separate git repo) and copy files from this repo:
```bash
git clone https://huggingface.co/spaces/<user>/scamshield-api && cd scamshield-api
cp ../scam-shield/{Dockerfile,requirements-api.txt} .
cp -r ../scam-shield/{src,api} .
mkdir -p web && cp -r ../scam-shield/web/config web/
mkdir -p models && cp ../scam-shield/models/{fast.joblib,hybrid.json} models/   # leave models/ empty for rules-only mode
cp ../scam-shield/deploy/hf_space_README.md README.md
git add . && git commit -m "deploy" && git push
```
3. Space > Settings > **Variables and secrets**: add `ALLOWED_ORIGINS` = your Netlify URL (no trailing slash, e.g. `https://scamshield.netlify.app`). Optional: `RATE_LIMIT` (default 30 per minute per IP).
4. Wait for "Running". Test: `https://<user>-scamshield-api.hf.space/health` should return `{"status":"ok","engine":"tfidf+rules"}`.
5. Time 20 requests (see below). The target is a median under 2 s. Free Spaces sleep after inactivity, so the first call can take 30 s or more: open it once before a demo.
```bash
for i in $(seq 20); do curl -s -o /dev/null -w "%{time_total}\n" -X POST https://<user>-scamshield-api.hf.space/predict -H "Content-Type: application/json" -d '{"text":"Aap ka account block ho jayega, abhi OTP bhejein"}'; done
```
Opt-in reporting stays OFF unless you add secrets `REPORT_FILE=/tmp/reports.jsonl` and `ADMIN_TOKEN=<long random string>`. Note that `/tmp` is erased when the Space restarts.

## B. Web app on Netlify (free)
1. app.netlify.com > Add new site > Import from GitHub > pick the repo.
2. Base directory `web`, build command `npm run build`, publish directory `web/dist`.
3. Environment variables: `VITE_API_URL` = `https://<user>-scamshield-api.hf.space` (no trailing slash), `VITE_USE_MOCK` = `false`.
4. Deploy, copy the site URL into the Space's `ALLOWED_ORIGINS` (step A3), and restart the Space.
5. Open the site on a phone. Check one scam and one safe message. If you see "Demo mode", `VITE_USE_MOCK` is still `true`.
(Vercel: same settings. GitHub Pages: build locally with `npm run build` and publish `web/dist`.)

## C. Before release
- [ ] Verify the helplines in `web/config/helplines.json` on official PTA and NCCIA pages, then change `official_source` to true.
- [ ] Test on Android Chrome, iPhone Safari and a low-end Android phone.
- [ ] Roman Urdu and Urdu text reviewed by a native speaker.
- [x] Provisional model replaced with `v2` (`python -m src.scamshield.build_v2`, saved under `scikit-learn==1.10.0`). On a fresh clone, copy `models/{fast.joblib,hybrid.json}` into `models/` before running `docker build` (since `models/` is gitignored).
