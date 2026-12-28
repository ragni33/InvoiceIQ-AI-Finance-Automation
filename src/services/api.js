// Service layer. Every call is simulated. Replace each method with a request to your backend:
//   load      GET   /invoices               for example a Supabase select
//   validate  POST  /invoices/:id/validate  Python rules plus Claude API checks
//   decide    PATCH /invoices/:id           n8n can listen for the change
// Extraction is simulated in the upload queue in App.jsx (see tick). Move it to:
//   extract   POST  /invoices/:id/extract   Python service that calls the Claude API
import { RAW, mkInv } from '../data/demo.js';
import { mathChecks } from '../lib/validation.js';

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const api = {
  load: async (fail) => {
    await wait(650);
    if (fail) throw new Error('timeout');
    return RAW.map(mkInv);
  },
  validate: async (inv) => {
    await wait(1100);
    return mathChecks(inv).filter((c) => !c.ok);
  },
  decide: async (id, decision) => {
    await wait(350);
    return { id, decision };
  },
};
