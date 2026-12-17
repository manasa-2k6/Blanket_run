# API contract

**Status:** agreed target contract for frontend/backend coordination. These routes are not implemented or connected in the current demo. All examples are illustrative.

Base URL (when deployed): `NEXT_PUBLIC_API_BASE_URL` configured for the environment. The demo does not require this variable and does not call the API.

## Common rules

- JSON requests and responses; HTTPS only.
- Validate request size, IDs, enums, positive integer quantities, and allowed fields on the server.
- Derive actor identity and ownership from verified authentication, never request-body fields.
- Return `400` invalid input, `401` unauthenticated, `403` unauthorized, `404` missing resource, `409` conflict/insufficient stock/invalid transition, and `500` unexpected server failure. Error body: `{ "error": { "code": "CONFLICT", "message": "..." } }`.
- Mutating operations should accept an idempotency key where retries could duplicate a business operation.

## Routes

| Method | Path | Purpose |
|---|---|---|
| GET | `/donations` | List donations; optional `?item=Blankets&centre=...` filters. |
| POST | `/donations` | Create a donation record. |
| GET | `/donations/{id}` | Read one donation. |
| PATCH | `/donations/{id}` | Update allowlisted centre/location/available quantity fields. |
| GET | `/requests` | List requests; optional urgency/status/item filters. |
| POST | `/requests` | Create a shelter request. |
| GET | `/requests/{id}` | Read one request. |
| PATCH | `/requests/{id}` | Update allowlisted request details; do not directly set fulfilled quantities. |
| POST | `/allocations/run` | Allocate available stock deterministically and explain partial/unfilled amounts. |
| GET | `/deliveries` | List delivery tasks; optional status/volunteer filters. |
| POST | `/deliveries/{id}/claim` | Atomically claim a Pending task for the verified volunteer. |
| PATCH | `/deliveries/{id}/status` | Advance one allowed delivery status transition. |

## Request and response examples

Create donation:

```json
{ "centre": "Seva Winter Hub", "location": "Indiranagar, Bengaluru", "item": "Blankets", "quantity": 20 }
```

Create shelter request:

```json
{ "shelter": "Asha Night Shelter", "location": "Shivajinagar, Bengaluru", "item": "Blankets", "quantity": 30, "urgency": "Critical" }
```

Allocation response:

```json
{
  "allocations": [{ "requestId": "REQ-2086", "deliveryId": "DLV-0313", "donationId": "DON-1048", "quantity": 20 }],
  "unfilled": [{ "requestId": "REQ-2086", "item": "Blankets", "quantity": 10 }],
  "explanation": "Critical requests are processed first; remaining blanket stock is insufficient to cover the full request."
}
```

Claim response: `{ "deliveryId": "DLV-0313", "status": "Assigned", "volunteerId": "server-derived-id" }`. A competing claim returns `409` and must not overwrite the winning volunteer.

Status body: `{ "status": "Picked Up" }`; the backend accepts only the next valid transition and derives the acting volunteer from the verified session.

## Validation requirements

Supported items: Blankets, Jackets, Thermal kits, Sleeping bags. Urgency: Critical, High, Normal. Quantity must be a positive integer within a server-configured cap. PATCH rejects unknown fields. Allocation must never reserve more than current available stock. Delivery updates must be idempotent and transactionally reconcile inventory/request counts.
