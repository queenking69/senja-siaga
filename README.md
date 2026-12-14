# Senja Siaga 🌅
**AWS Amplify Your Ideas hackathon — #social-good.** Flood/disaster preparedness for Indonesian families and neighborhoods, where seasonal flooding displaces households that often have no go-bag, meeting point, or shelter plan.

## What it does
- **Readiness score (0–100)** from a 6-item checklist, with the highest-impact next action first.
- **Personalized go-bag plan** by household size and days: quantities, total/per-carrier weight, and a warning when a bag is too heavy to evacuate on foot (>15 kg/carrier).
- **Capacity-aware shelter ranking**: hazard-unsafe shelters are demoted even if nearer; full shelters rank below available ones.
- **WhatsApp emergency card** generated as copy-paste text — works offline, no account, no data leaves the device.

## Run / test
```bash
npm test          # node test/siaga.test.mjs — 8 assertions
npx serve .       # or any static server; open index.html
```
Deploy: connect this repo in AWS Amplify Hosting (free tier); `amplify.yml` included. Zero dependencies, zero backend cost.

## Honesty notes
Shelter data in the demo is sample data, clearly labelled "(contoh)"; production use needs official BPBD/local shelter feeds. No claim of live disaster alerts.
