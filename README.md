# 1. Project overview

- **Project name:** CloudWise
- **Name:** MOHAMMAD ARHAAN
- **College:** ABES Engineering College, Ghaziabad
- **Roll number:** 2500321530114
- **Section:** AIML-B
- **Problem chosen:** Problem 2 — CloudWise
- **Summary:** Compare cloud service models, monthly costs, and elastic scaling for a workload.

# 2. System parameters

All editable rates and assumptions are in `src/config/cloudwise.ts`.

| Parameter | Value |
| --- | --- |
| Target utilisation | 0.70 (70% per instance) |
| Minimum instances | 1 at every hour |
| Scale-up delay | 1 hour; new instances serve traffic from the next hour |
| Month | 30 days / 720 hours |
| IaaS Small | 2 vCPU, 4 GB, ₹4/hour, 100 req/s |
| IaaS Medium | 4 vCPU, 8 GB, ₹8/hour, 200 req/s |
| IaaS Large | 8 vCPU, 16 GB, ₹16/hour, 400 req/s |
| Reserved IaaS | 40% off, charged for all 720 hours/month |
| PaaS app instance | ₹6/hour, 150 req/s, one instance at a time |
| SaaS | ₹150/user/month, unlimited capacity |
| On-premise | ₹2,40,000 capital amortized over 36 months + ₹3,000/month upkeep, 400 req/s |
| Storage | ₹2/GB-month |
| Data transfer out | ₹5/GB |

The instance rule is `Math.max(1, Math.ceil(rps / (capacity * 0.70)))`.

# 3. Technical architecture

[Architecture diagram](docs/architecture.svg)

- **Frontend:** Next.js App Router, React, TypeScript, Tailwind CSS and Recharts. The browser renders responsive workload forms, charts, comparisons and reports. This is a PaaS style frontend deployment on Vercel.
- **Backend:** Next.js Route Handlers run as Vercel serverless functions. They validate and estimate workloads, and provide CRUD APIs. This is a serverless PaaS model.
- **Database:** Neon Postgres serverless stores saved scenarios as JSONB records. It is a managed database service (DBaaS/PaaS), accessed with pooled HTTP queries.
- **Service models:** CloudWise recommends IaaS, PaaS or SaaS based on explicit workload rules. Deployment recommendations are Public, Private or Hybrid.

# 4. Proof of zero cost

The application uses the Vercel Hobby tier, Neon Postgres free tier, and open-source npm packages (Next.js, React, Tailwind CSS, Recharts, jsPDF, Zod, and Neon serverless driver). No paid services are required by the code.

**No card entered and no paid plan started.** This project does not have access to account billing state, so this is the intended setup declaration; verify it in your provider accounts before submission.

# 5. Scaling to 800 users

At 800 concurrent users, Vercel can distribute stateless Next.js requests across serverless instances while Neon’s serverless driver uses HTTP pooling, avoiding one long-lived TCP connection per browser. The model itself computes from 24 hourly RPS values; concurrent users are an input for SaaS cost, not a direct RPS conversion. The first limits are likely database connection/query capacity, request bursts, and the provider’s free-tier quotas. Use short indexed queries, rate limiting, and a paid plan or queue only if measured demand exceeds free limits. The app creates its scenarios table lazily and returns a clear 503 if `DATABASE_URL` is absent.

# 6. Setup and API

1. Install Node.js 20+ and npm.
2. Create a free Neon Postgres project and copy its pooled connection string.
3. Copy `.env.example` to `.env.local`; fill `DATABASE_URL`, `ROLL_NO`, `PROBLEM_NUMBER`, and `NEXT_PUBLIC_APP_URL`.
4. Run `npm install`, then `npm run dev`; open `http://localhost:3000`.
5. Run `npm run seed` once to insert the sample College ERP scenario. The scenarios table is created automatically on first scenario API use.
6. Run `npm run build` for a production build.

Variables in `.env.example`: `DATABASE_URL`, `ROLL_NO`, `PROBLEM_NUMBER=2`, `NEXT_PUBLIC_APP_URL`.

**Health:** `GET /health` returns `{ "roll_no": "2500321530114", "problem": 2, "commit": "local" }`; on Vercel, `commit` is the first seven characters of `VERCEL_GIT_COMMIT_SHA`.

**Estimate:** `POST /api/estimate`

```json
{"users":800,"traffic":[8,5,4,3,3,8,25,55,90,120,140,130,110,125,145,120,80,60,40,25,15,12,10,8],"storageGb":500,"transferGb":1200,"osControl":false,"campusData":false}
```

**List scenarios:** `GET /api/scenarios` returns an array of saved records.

**Save scenario:** `POST /api/scenarios`

```json
{"name":"College ERP","workload":{"users":800,"traffic":[8,5,4,3,3,8,25,55,90,120,140,130,110,125,145,120,80,60,40,25,15,12,10,8],"storageGb":500,"transferGb":1200,"osControl":false,"campusData":false}}
```

**Read scenario:** `GET /api/scenarios/{id}`. **Delete scenario:** `DELETE /api/scenarios/{id}`. These routes require `DATABASE_URL`.

# 7. Important links

- Live demo: https://you-are-an-autonomous-senior-full-arhaan.vercel.app
- Health: https://you-are-an-autonomous-senior-full-arhaan.vercel.app/health
- GitHub repo: https://github.com/ARHAAN812/cloudwise-abes-hackathon-2026
- Architecture diagram: [docs/architecture.svg](docs/architecture.svg)
- Evaluator test login: Not applicable; the app has no login or account system.
- Demo video: `<add demo video URL>`

# 8. Declaration

I declare this is my individual hackathon project work. AI tools used: Codex.
