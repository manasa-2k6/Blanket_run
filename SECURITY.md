# Security policy

## Reporting a vulnerability

Please do not report security vulnerabilities in public issues. Contact the project maintainers privately using the disclosure channel the team adds before public release. Do not include real user or AWS credentials in a report.

## Current prototype limitations

The demo role selector is not authentication. Browser state is not an access-control boundary and the allocation/claim interactions are not safe for concurrent users. Do not enter real personal or operational data. Production deployment requires verified identity, server-side authorization on every protected operation, validated writable fields, atomic DynamoDB conditions/transactions, least-privilege AWS roles, and security testing.

No AWS keys or credentials should be placed in frontend code, repository files, issues, or chat.
