# Final release checks

Record the commit SHA, deployment URL, date and actual result for each check. Run automated tests with local/CI test configuration and a disposable database. Use a fictional résumé for live tests.

## Automated checks

From the repo root, with both package trees installed, use the same test environment variables as the repository CI workflow:

```powershell
npm run build --prefix server
npm run test:all --prefix server
npm run lint --prefix client
npm run build --prefix client
npm run test:ui:coverage --prefix client
cd client
npx playwright install chromium
npm run test:e2e
```

## Production smoke test

Start at https://resumatch-ai-client.vercel.app/. Use a fresh browser session and retain the test account's verified login for the protected checks.

| Check | Action | Expected result | Actual result |
|---|---|---|---|
| API | Open the backend /api/health endpoint. | HTTP 200 and the application's health response. | Pending |
| Session | Sign in, refresh the dashboard, then open My Resumes. | Your account and résumé list remain available. | Pending |
| Upload | Upload a new fictional text-based PDF and inspect the extracted text. | Title and text match the sample. | Pending |
| Live analysis | Use the authorized account, give consent and analyze the new résumé. | A saved analysis opens with feedback and an ATS-style score. | Pending |
| Job match | Submit a fictional description with one skill present and one absent from the sample. | Inspect matched/missing evidence and the saved match score. | Pending |
| Improvements | Request a summary rewrite and review it against the input. | A suggestion appears for review. | Pending |
| PDF regression | From saved history download an analysis and a job match. Open both files. | Both requests return 200 and application/pdf. Each file opens with the correct title and account-specific data. | Previously reported working; recheck both on release |
| Access scope | With a separate verified test account, view its dashboard and request live generation using its own fictional résumé. | Dashboard shows that account's records. Live generation is declined with 403. | Pending |
| Sign-out | Log out, refresh, then open a protected view. | A fresh authenticated session is required. | Pending |

## Evidence

Capture the report view and the job-match skill comparison from a fictional test account. Crop browser tabs, email addresses and account identifiers before publishing screenshots. Check that any PDF screenshot shows fictional content. When recording a failure, note the route, HTTP status and request ID.

The production PDF regression deserves a separate check even after a successful local build. The observed deployment failure happened when the server constructed its first PDF document and loaded standard font data.
