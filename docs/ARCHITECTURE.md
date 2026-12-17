# Architecture

**Status:** proposed AWS production design; only the Next.js demo frontend exists today. The Vercel DynamoDB integration was unavailable in the user’s area, and no AWS infrastructure has been created or connected.

## Planned system

```mermaid
flowchart LR
  C[Browser] --> F[Next.js frontend on AWS Amplify]
  F -->|HTTPS JSON API| G[Amazon API Gateway]
  G --> L[AWS Lambda · Node.js/TypeScript]
  L --> D[(Amazon DynamoDB)]
  L --> A[CloudWatch logs]
```

## Frontend/backend boundary

The demo currently uses `lib/warmroute-demo.ts` and React state. It does not send API requests. The intended boundary is a typed service module that calls the configured API Gateway base URL; frontend components must not access DynamoDB or AWS credentials directly. When connected, demo and AWS services should be distinct implementations with a visible mode indicator and no silent demo fallback from live mode.

## AWS service responsibilities (planned)

- **AWS Amplify Hosting:** host the built frontend.
- **Amazon API Gateway:** public HTTPS routes, request throttling, and Lambda integration.
- **AWS Lambda:** validate requests, authorize operations, execute allocation and delivery transitions.
- **Amazon DynamoDB:** durable donation, shelter request, delivery, and volunteer data.
- **Amazon CloudWatch:** operational logs and alarms.

No service above has been provisioned or verified for this project. Check regional service availability and costs before provisioning. Keep AWS credentials out of browser code and Git; use narrowly scoped Lambda execution roles.

## Allocation flow (planned)

1. Load open requests and available inventory from authoritative backend records.
2. Sort Critical, then High, then Normal; use stable creation time and ID tie-breakers.
3. Match exact item types, drawing from multiple centres as necessary.
4. Reserve available units using DynamoDB conditional writes/transactions; return allocated quantities and unfilled remainder.
5. Create delivery records and activity events only when reservations succeed.
6. Return an explanation: urgency rank, contributing centres, amount matched, and amount remaining.

## Delivery lifecycle (planned)

`Pending → Assigned → Picked Up → Delivered`. Claim is an atomic conditional update from Pending. Every transition validates the previous state and authorized actor on the server. Marking Delivered commits stock reduction and request fulfillment consistently with an idempotent transaction.

## Access and security (planned)

The current demo role switcher is not authentication. Production requires verified identities and resource-level server-side authorization. Validate allowed fields and values at API boundaries; never trust client-submitted ownership, quantity, role, or status. Use a Lambda role limited to the required tables and operations. Add logs without sensitive personal data and test duplicate/concurrent mutations before a public release.
