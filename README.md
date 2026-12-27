# ResuMatch AI

ResuMatch AI helps a candidate review a résumé before applying for a job. Upload a text-based PDF, inspect the extracted text, then compare it with a job description. The app shows which requirements appear in the résumé, suggests edits and exports the saved results as PDFs.

[Open the deployed app](https://resumatch-ai-client.vercel.app/) · [API guide](docs/API.md) · [Release checks](docs/TESTING.md)

![Dashboard showing résumé counts, analysis scores, job matches and quick actions](docs/screenshots/dashboard.png)

## Trying the portfolio build

Live Gemini generation is restricted to a designated, verified test account. Use fictional résumés and fictional job descriptions without personal or confidential information. The deployment uses live responses, so availability depends on the provider. The dashboard image above shows a sample workspace from development.

## How an analysis works

1. The API validates the upload and extracts the text and page count. A scanned image-only PDF needs a text layer before analysis.
2. After consent, the backend sends extracted text to Gemini for résumé feedback. For job matching, Gemini extracts requirements from the job description and the backend compares them with the résumé text.
3. The dashboard displays saved findings, an ATS-style checklist score and a job match score. These scores describe evidence in the document. They cannot establish a candidate’s ability or predict a hiring decision.
4. The signed-in owner can revisit an analysis or match and download its PDF. Export uses the saved report without another AI request.

## Architecture

```mermaid
flowchart LR
    U[Browser] --> UI[React and TypeScript on Vercel]
    UI -->|/api| API[Express API on Vercel]
    API -->|Users, résumés and reports| DB[(MongoDB Atlas)]
    API -->|Consented synthetic text| AI[Google Gemini]
    API -->|Transactional email| Mail[Brevo]
    API -->|Saved report data| PDF[PDFKit]
    PDF -->|PDF buffer| API
```

The client handles uploads, consent and report views. Express enforces access checks and the synthetic testing policy. Server credentials stay in the backend. React, TypeScript and Tailwind power the UI. The API uses Node.js, Express, Mongoose, pdf-parse and PDFKit.

## Run locally

Use Node.js 22 and npm. From the repository root install each package with its lockfile:

```powershell
npm ci --prefix server
npm ci --prefix client
```

Create a private `server/.env` for local development. Use a development Atlas database or a MongoDB replica set for the transaction-backed job matching flow. Configure a verified Brevo sender for account verification. Replace the placeholders with your own development values.

```dotenv
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=<development database connection string>
JWT_SECRET=<random development secret of at least 32 characters>
EMAIL_PROVIDER=brevo
EMAIL_FROM=<verified sender address>
BREVO_API_KEY=<development Brevo key>
AI_DATA_MODE=synthetic
PUBLIC_DEMO_MODE=false
RECORD_DEMO_FIXTURES=false
GEMINI_API_KEY=<development Gemini key>
GEMINI_MODEL=<model available to your project>
```

In `client/.env.local`, set `VITE_API_URL=http://localhost:5000/api` for a direct local backend connection and `VITE_PUBLIC_DEMO_MODE=false`. For the live synthetic testing banner set `VITE_LIVE_SYNTHETIC_TEST_MODE=true`.

Start one process in each of two terminals from the repository root:

```powershell
npm run dev --prefix server
```
```powershell
npm run dev --prefix client
```

Open the URL printed by Vite. Sign up, verify your email and upload a fictional text-based PDF. In production, the backend also checks the MongoDB user ID configured as `LIVE_SYNTHETIC_TEST_USER_ID` before live generation.

## Engineering note

Both PDF export routes share one PDFKit document builder. During deployment the function could serve report data but failed when PDFKit first loaded Helvetica. Registering the packaged font data before constructing the PDF document restored downloads without regenerating the reports.

## Build and delivery

The frontend and backend deploy as separate Vercel projects. The production client uses `/api` through a rewrite to the backend. The repository also contains Docker builds and a GitHub Actions workflow for automated checks. See the [test commands and production acceptance checks](docs/TESTING.md).
