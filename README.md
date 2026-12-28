# InvoiceIQ

A demonstration of an AI-assisted invoice processing app for finance teams: upload, extraction review, validation, approvals, suppliers and analytics.

**This is a front-end prototype.** All companies and figures are fictional. AI extraction, confidence scores and validation findings are simulated, and savings are estimates. Uploaded files are not read or sent anywhere. Changes reset when you reload the page.

## Run it

Requires Node.js 22.12 or later.

```bash
npm install
npm run dev
```

Open the address shown in the terminal. For a production build, run `npm run build`; the result is in `dist/`.

## What you can try

- **AI Validation:** review a changed bank account, a likely duplicate, wrong totals, VAT problems and missing fields. Resolving an issue updates the counts and the audit trail, and can be undone.
- **Approval Center:** approve, reject or request a correction. Invoices over €10,000 need a second approver. The app never makes a payment.
- **Upload Invoices:** add the sample files. One fails on purpose to show the retry.
- **Invoice detail:** edit extracted fields next to the original document. Dashed outlines are AI suggestions; solid ones are confirmed by a person.
- **Settings:** change the approval limit, validation rules and savings assumptions, or show the empty and error states.

## Structure

```
src/
  App.jsx        State, actions and the data each screen receives
  screens/       One file per screen
  components/    InvoiceDocument, TrendChart, StatusBadge, ConfidenceMeter, StateMessage
  data/demo.js   Fictional suppliers, invoices, issues and history
  lib/           Formatting, navigation and invoice arithmetic checks
  services/      Simulated API
canvas-source/   Original design canvas files, for reference only
```

## Connect a backend

Nothing is connected yet. `src/services/api.js` holds the simulated calls and suggests an endpoint for each:

| Method | Suggested endpoint | Suggested service |
| --- | --- | --- |
| `load` | `GET /invoices` | Supabase |
| `validate` | `POST /invoices/:id/validate` | Python, Claude API |
| `decide` | `PATCH /invoices/:id` | Supabase, with n8n listening for changes |

Still to move into that layer: extraction, which is simulated by `tick()` in `App.jsx`, and saving comments, field edits and settings. Keep API keys on the server, never in this front end.

## Built with

React, Vite and plain CSS. Charts are drawn without a chart library.
