# WarmRoute — project write-up

## Project name and pitch
**WarmRoute — Every blanket finds its way home.** A winter donation coordination platform designed to connect donation centres, shelters, and volunteers through shared inventory, transparent matching, and delivery tracking.

## Problem and importance
In cold weather, donation supplies and shelter requests are fragmented across organisations. Shelters may not know what is nearby, centres need to prioritise limited supplies, and volunteers lack a clear pickup/delivery task. Delays leave winter essentials away from the people who need them.

## Solution and audience
WarmRoute provides a shared workflow for donation centres, shelters, and volunteers. The current prototype demonstrates those roles with a clearly marked demo role switcher, donation and request entry, urgency-aware allocation, task claiming, delivery stages, and an activity history.

## Features demonstrated in the current prototype
- Dashboard summaries across inventory, open/critical requests, and deliveries.
- Donation and shelter-request forms with supported item types and urgency levels.
- Deterministic Critical → High → Normal allocation; combines multiple centres and reports full/partial/no stock matches.
- Volunteer delivery task claim and Pending → Assigned → Picked Up → Delivered flow.
- Browser-session data is temporary. This is not a production multi-user app.

## Innovation and allocation methodology
The approach emphasizes transparent logistics rather than an unnecessary paid AI service. The deterministic rule-based method sorts requests by urgency and creation order, then consumes same-item stock from multiple centres without exceeding availability. Each recommendation explains its contributing centres and unfilled remainder. Production allocation needs server-side transactional reservations to handle simultaneous users safely.

## AWS architecture and implementation status
The proposed production stack is Next.js on AWS Amplify, API Gateway, Node.js/TypeScript Lambda, and DynamoDB. The current delivery is frontend demo code only. No AWS resources, API implementation, database, identity provider, or deployment has been created or verified. See `ARCHITECTURE.md` for the proposed design.

## Challenges and limitations
The main correctness challenge is keeping stock, request fulfillment, allocation reservations, and volunteer claims consistent under concurrent writes. The browser prototype cannot guarantee cross-user concurrency or durable persistence. Regional availability for the DynamoDB integration needs resolution before selecting the production deployment path.

## Expected social impact
A shared, explainable view can help partners discover usable supplies, respond to urgent needs, coordinate volunteer effort, and reduce preventable delays. Impact claims require a real deployment and measured outcomes; this prototype does not yet establish them.

## Future scope
Connect a verified AWS account/region, implement and test Lambda APIs and DynamoDB transactions, add appropriate production authentication and authorization, deploy with AWS SAM and Amplify, measure delivery outcomes, and test with partner organisations.

## Team, contributions, event
Add accurate team names and contributions before submission. Event: WeMakeDevs Winter Hacks 2026.
