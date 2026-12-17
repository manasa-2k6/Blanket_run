# Testing and verification

## Verified in this work session

- `pnpm exec tsc --noEmit` — passed after the final application-code edit.
- Browser flow passed at 869×475: dashboard → four allocation tasks → volunteer claim → Picked Up → Delivered; demo delivery counters updated.
- Responsive view was inspected at 375×667; `document.documentElement.scrollWidth` matched the 375px viewport width.
- Activity allocation filter was clicked and showed only allocation events.
- Shelter request creation passed after completing a required text field; the new Critical request appeared in the table and summary.
- Browser runtime error check returned no errors. React DevTools/HMR informational logs were present.
- Production build, inventory form submission, AWS integration, and backend concurrency checks remain pending.

## Current prototype manual checks

After each relevant change, verify in a browser:

1. Dashboard renders seeded Bengaluru data and Demo data labels.
2. Add a donation and confirm stock metrics/table update.
3. Add a Critical shelter request and confirm it appears ahead of lower urgency requests.
4. Run allocation with the sample 30-blanket request; confirm 20 + 10 are allocated across centres, stock is reserved once, and a repeat run does not exceed requested quantity.
5. Run allocation with insufficient matching stock; confirm the shortfall is visible and no other item type is incorrectly allocated.
6. Claim a pending volunteer task; confirm it becomes Assigned and cannot be claimed again in this browser session.
7. Advance Assigned → Picked Up → Delivered; confirm inventory and request counts reconcile on delivery.
8. Check keyboard access, narrow viewport, empty/search states, and browser console.

## Required before claiming production readiness

- Automated unit tests for allocation: full, multi-centre, partial, no-stock, urgency order, repeat runs, and tie-breakers.
- API tests for validation, authentication, authorization, and allowed status transitions.
- DynamoDB concurrency tests for duplicate allocation and simultaneous volunteer claims.
- Inventory/request consistency and idempotent delivery completion tests.
- End-to-end donation → request → allocation → claim → pickup → delivered test against an AWS test environment.
- SAM template validation and frontend build, after their commands and infrastructure exist.
- Amplify/API deployment checks, region confirmation, cost review, and live AWS data verification.

Do not convert pending items into passing results without running and recording them.
