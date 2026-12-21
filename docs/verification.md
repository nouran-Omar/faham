# Verification

Checks run against the local source tree:

- `npm run build --prefix frontend` — TypeScript check and Vite production build.
- `backend/.venv/Scripts/python.exe -m pytest backend/tests -q` — API study flow and PDF text chunking.
- ML training smoke check — chronological split, probability output and evaluation metrics using generated demonstration rows. This validates the pipeline only; it is not evidence of learner-level accuracy.
- Browser walkthrough — home, upload, dashboard, PDF workspace, quiz, login preview and registration preview.
- Public pages — static home, study tips, project guide, footer navigation and Swagger proxy link.

## Release boundaries

- Sign-in and registration are visual previews. There is no account backend, identity verification or authenticated access.
- Netlify configuration is included, but no live Netlify deployment has been created for this checkout.
- The study API and database need a separately hosted service for a public trial.
- The default memory estimate is a heuristic. A trained classifier needs real review records and separate chronological evaluation before its estimates can be treated as useful.
- Text-based PDFs are supported. Scanned PDF OCR is not implemented.
