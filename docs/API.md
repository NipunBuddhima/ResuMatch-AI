# ResuMatch AI API

The deployed browser client uses the same-origin base path `/api`. The direct production API base is `https://resumatch-ai-serve-five.vercel.app/api`. Paths below are relative to that base.

## Core résumé-to-report flow

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Read API health. |
| POST | `/resumes/upload` | Upload a text-based PDF using multipart field `resume`. |
| GET | `/resumes` | List the signed-in user's résumés. |
| GET | `/resumes/:id` | Inspect a saved résumé and extracted text. |
| GET | `/resumes/:id/download` | Download the original PDF. |
| PATCH | `/resumes/:id/rename` | Rename a résumé. |
| POST | `/analysis/resume/:resumeId` | Request analysis for the selected résumé. |
| GET | `/analysis/resume/:resumeId` | Retrieve its saved analysis. |
| GET | `/analysis/history` | List saved analyses for the current user. |
| GET | `/analysis/history/:id` | Read a saved analysis by analysis ID. |
| POST | `/job-matches` | Compare a résumé with a supplied role title and job description. |
| GET | `/job-matches/:id` | Read a saved job match. |
| GET | `/reports/:analysisId/pdf` | Download a résumé analysis report. |
| GET | `/reports/job-matches/:matchId/pdf` | Download a job match report. |

Use the ID of the **analysis** or the **match** for report exports. The résumé ID identifies the uploaded document.

## Access and responses

Use the signed-in application session. Upload and live generation require email verification. For live synthetic generation in production, the account must also be the configured tester and confirm fictional input. Keep the provider key on the server.

For example, selecting **Download Job Matching Report** sends:

```http
GET /api/reports/job-matches/<matchId>/pdf
```

A successful response is binary, with HTTP 200, `Content-Type: application/pdf`, an attachment filename and `Cache-Control: private, no-store`. The server looks up the match using the signed-in user's ID before generating the PDF.

An invalid report ID returns 400. An unauthenticated request to a protected endpoint returns 401. A signed-in account outside the live-test allowlist receives 403 when requesting live AI generation. Unsupported upload formats are rejected. Provider availability can affect new analysis requests.

## Résumé improvement

Verified users can request suggestions through `POST /ai/improve-summary`, `POST /ai/improve-bullet`, `POST /ai/improve-project` and `POST /ai/keyword-suggestions`. These are suggestions for the user to review before editing their résumé.
