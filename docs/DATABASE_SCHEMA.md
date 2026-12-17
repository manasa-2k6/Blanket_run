# Database schema proposal

**Status:** design only. DynamoDB was not connected or provisioned; table keys and access patterns need review against the selected AWS region/account before deployment.

The hackathon brief proposes four tables. IDs below are opaque generated identifiers. Add TTL only for explicitly temporary records; business records should not expire automatically.

## Donations

- Partition key: `donationId` (String).
- Attributes: `centreId`, `centreName`, `location`, `itemType`, `onHand`, `reserved`, `createdAt`, `updatedAt`, `version`.
- GSI1: `centreId` (partition) + `updatedAt` (sort), for centre inventory.
- GSI2: `itemType` (partition) + `locationKey` (sort), for regional stock searches.
- Invariant: `0 <= reserved <= onHand`; allocatable stock is `onHand - reserved`.

## ShelterRequests

- Partition key: `requestId` (String).
- Attributes: `shelterId`, `shelterName`, `location`, `itemType`, `quantity`, `fulfilled`, `allocated`, `urgency`, `status`, `createdAt`, `updatedAt`, `version`.
- GSI1: `status` (partition) + `urgencyCreatedAt` (sort), for prioritized open requests.
- GSI2: `shelterId` (partition) + `createdAt` (sort), for a shelter’s requests.
- Invariant: `0 <= fulfilled + allocated <= quantity`.

## Deliveries

- Partition key: `deliveryId` (String).
- Attributes: `requestId`, `donationId`, `shelterId`, `volunteerId`, `itemType`, `quantity`, `status`, `createdAt`, `updatedAt`, `version`.
- GSI1: `status` (partition) + `createdAt` (sort), for available tasks and operations.
- GSI2: `volunteerId` (partition) + `createdAt` (sort), for a volunteer’s claimed tasks.
- Claim condition: update only when `status = Pending` and `attribute_not_exists(volunteerId)`.

## Volunteers

- Partition key: `volunteerId` (String), sourced from a verified identity provider in production.
- Attributes: `displayName`, `homeLocation`, `active`, `createdAt`, `updatedAt`.
- No public endpoint may set another volunteer’s identity or permissions.

## Atomic consistency

Use `TransactWriteItems` for a multi-centre allocation reservation and its request/delivery records. Conditions must verify stock and request remainder at write time. Use an atomic conditional update for claims. Delivery completion must be idempotent and atomically decrease donation `onHand`/`reserved`, increase request `fulfilled`, decrease request `allocated`, update delivery status, and write an activity event. Reconcile conflicts by re-reading state and returning `409`; never blindly retry a partial business mutation.

## Access patterns to verify

1. List regional available stock by item and centre.
2. Fetch urgent open requests in a service area.
3. Read/update one donation, request, or delivery by ID.
4. List pending deliveries for volunteers.
5. List one volunteer’s claimed deliveries.
6. Read a shelter’s requests.
7. Query activity by region/time (requires an activity table or event sink if persisted history is needed).

Revisit GSI design after selecting the expected query volume and regional partitioning. This proposal is not an applied schema.
