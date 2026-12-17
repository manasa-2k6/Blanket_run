# Contributing to WarmRoute

## Current status
This prototype currently provides an in-memory frontend demo. AWS API/database integration is planned, not live. Keep sample data visibly separate from live service data.

## Setup

Use Node.js 20+ and pnpm. Install dependencies with `pnpm install`, then start the development server with `pnpm dev`. No AWS credentials or environment variables are needed for the demo.

## Branches and commits

Use focused branches such as `feat/inventory-form` or `fix/allocation-reservation`. Prefer imperative commit subjects, for example `Add urgency-first allocation preview`. Avoid committing `.env*` files except the explicitly safe `.env.example` template.

## Pull requests

Open a pull request for review before merging. Include a summary, affected features, tests actually performed, screenshots for UI changes, and known limitations. Keep frontend/API contracts synchronized with `docs/API.md` and update the submission checklist only after verification.

## Review expectations

Review correctness, accessibility, input validation, security boundaries, and whether documentation reflects actual behavior. Never claim AWS connectivity, authorization, successful deployment, or test results without evidence.
