# WarmRoute

**Every blanket finds its way home.**

WarmRoute coordinates winter donations, shelter requests, fair stock allocation, and volunteer deliveries across local relief networks.

## Why it matters

During cold weather, shelters may not know which supplies are available nearby, donation centres need a fair way to prioritise urgent requests, and volunteers need a clear handoff workflow. WarmRoute brings those steps into one shared view.

## Current demo

The current frontend is an interactive, in-memory demo using realistic Bengaluru sample locations. It includes a dashboard, donation inventory, shelter requests, deterministic allocation recommendations, a volunteer task list, delivery tracking, and activity history. Forms and workflow actions work in the current browser session; refreshing resets the sample state. This is **not** production authentication or a live AWS-connected application.

AWS Lambda, API Gateway, DynamoDB, AWS Amplify, live API calls, persistence, and production deployment have **not** been configured or verified. The service/API and schema notes in `docs/` describe the intended integration boundary and remain proposed until implemented and tested.

## Key features

- Priority-first allocation: Critical → High → Normal.
- Combines matching item stock across donation centres; shows full, partial, and unavailable matches.
- Reserves only available demo stock and prevents repeated allocation within the current page session.
- Volunteer task claiming and Pending → Assigned → Picked Up → Delivered progression.
- Demo inventory and shelter-request forms, stock summaries, and activity updates.
- Explicit demo labels to distinguish sample data from live AWS data.

## Screenshots and preview

Capture current screenshots and add the verified public preview URL before submission. No public deployment URL is configured yet.

## Architecture

The current app is a Next.js App Router frontend with demo data and browser-session state. The planned production architecture is documented in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): frontend → typed API service → API Gateway → Lambda → DynamoDB. No AWS services are currently connected.

## Stack and structure

- Next.js 16, React 19, TypeScript, Tailwind CSS 4.
- `app/` — Next.js route and global theme.
- `components/warmroute-app.tsx` — interactive demo experience.
- `lib/warmroute-demo.ts` — demo types and seeded sample state.
- `docs/` — proposed API/data design, demo and submission notes.

## Run locally

Requirements: Node.js 20+ and pnpm.

```sh
pnpm install
pnpm dev
```

Open `http://localhost:3000`. No API URL, credentials, or AWS environment variables are required for the demo.

## Allocation and data design

The browser demo sorts outstanding requests by urgency and allocates matching items from centres with available quantities. It can combine multiple centres and surfaces shortages. The algorithm is deterministic, not AI-powered. The proposed DynamoDB keys, conditional updates, API shape, and deployment boundary are described in `docs/DATABASE_SCHEMA.md`, `docs/API.md`, and `docs/ARCHITECTURE.md`; they are not a deployed implementation.

## Testing and verification

`pnpm exec tsc --noEmit` passed. Browser verification covered the dashboard, four-task allocation, volunteer claim, and delivery through completion; the desktop view (869×475) and mobile view (375×667) were checked. Backend, production build, and AWS integration tests remain pending. See [`docs/TESTING.md`](docs/TESTING.md) and [`docs/SUBMISSION_CHECKLIST.md`](docs/SUBMISSION_CHECKLIST.md) for current status.

## Security and limitations

- The role switcher is for demo navigation only; it is not authentication or authorization.
- Demo state is in memory and is cleared on refresh.
- No AWS credentials, secrets, or production data are included.
- Allocation and claim atomicity across multiple users requires backend conditional writes/transactions; the browser demo is not concurrency-safe.
- Do not claim AWS integration, deployment, tests, or security controls until independently verified.

## Team and hackathon

- Team members and contributions: **Add verified names and contributions before submission.**
- Event: WeMakeDevs Winter Hacks 2026.

## More documentation

- [Project write-up](docs/PROJECT_WRITEUP.md)
- [Architecture](docs/ARCHITECTURE.md)
- [API contract](docs/API.md)
- [Database schema proposal](docs/DATABASE_SCHEMA.md)
- [Testing status](docs/TESTING.md)
- [Under-three-minute demo outline](docs/DEMO_SCRIPT.md)
- [Submission checklist](docs/SUBMISSION_CHECKLIST.md)
