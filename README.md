# Website Factory (MVP)

Backend pipeline for a template-based, white-labeled website factory.

## What’s included
- Queue-driven workers (copy → design → assemble → QA → publish)
- Approval gating (manual approval required; auto-publish flag present)
- DB schema draft
- Prompt templates for AI copy
- Vercel deploy stubs

## Quick start
1. `cp .env.example .env`
2. `npm install`
3. Start Redis + Postgres
4. Apply schema: `psql $DATABASE_URL -f src/db/schema.sql`
5. Run API: `npm run api`
6. Run workers as separate processes (see scripts)

### Intake example
```
curl -X POST http://localhost:3001/intake \
  -H "content-type: application/json" \
  -d '{
    "requestId": "req_demo_001",
    "businessName": "Acme Plumbing",
    "industry": "Home Services",
    "goals": "Generate leads and phone calls",
    "pages": ["Home", "Services", "About", "Contact"],
    "tone": "Professional, friendly",
    "description": "Local plumbing company in Phoenix",
    "contactEmail": "owner@acmeplumbing.com"
  }'
```

## Notes
- Copy worker now writes JSON drafts to `data/drafts/<requestId>.json`.
- API persists intake + status to Postgres (requires `DATABASE_URL`).
- New endpoints: `GET /status/:id` and `POST /approve/:id`.
- Vercel deploys via deploy hooks (preferred) or API token + project id.
- Copy worker supports OpenAI when `COPY_PROVIDER=openai` and `OPENAI_API_KEY` set.
