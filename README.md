# Cruxable | Character First Education
Local Elementary foundation (WU01 verified candidate; acceptance pending). No learning activity or student records yet.

## Local setup
Read `AGENTS.md`, `PROJECT_STATE.md`, `ARCHITECTURE.md` and the WU01 handoff. Use patched compatible Node 24 LTS (reference 24.23.0, npm 11.21.3; actual local versions to record). Authentic `package-lock.json` is now present. Restore from it; do not regenerate routinely.

```powershell
node --version
npm --version
git --version
npm ci
npx playwright install chromium
npm run verify
npm run dev
```

Development and production preview: http://127.0.0.1:5175/ . Stop one server before starting the other or browser tests. Build: `npm run build`; preview: `npm run preview`. No public binding or external runtime requests. Current colors, typography and text mark are provisional; no production visual identity approval implied.

After acceptance and owner commit: `npm run context:export -- --module ACAD-01 --mode planning` or `npm run context:export -- --work-unit CRX-POC-WU02 --mode planning`. Full current foundation snapshot: `npm run context:export -- --work-unit CRX-POC-WU01 --mode full`. Existing outputs refused; `.exchange/` ignored; clean tracked baseline required. `npm run context:export -- --help` / `npm run context:apply -- --help`. See governance and WU01 handoff. No new WU automatically authorized.
