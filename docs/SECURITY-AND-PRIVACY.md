# NEXUS RP — Public Security and Privacy Notes

This document describes safe public-project practices. It intentionally contains no credentials, private server addresses, account identifiers, personal information or operational secrets.

## Never publish secrets

Do not commit or paste:
- Cfx.re/FiveM server registration keys
- Database URLs, usernames or passwords
- txAdmin passwords, session cookies or recovery codes
- API tokens, OAuth client secrets or signing keys
- Remote Windows host credentials or private connection details
- Private player records, reports, IP addresses or personal contact details

Use environment variables or the hosting provider's secret manager for production values. Keep real production configuration files out of Git. Commit only clearly fake example values such as `CHANGE_ME`.

## If a secret is exposed

1. Revoke or rotate the exposed credential immediately at its issuing provider.
2. Check relevant access logs for unexpected use.
3. Remove the value from active configuration and prevent it from being committed again.
4. Remember that deleting a value in a later commit does not erase it from Git history or copies.
5. Notify affected service owners and follow the provider's incident guidance.

Do not post the exposed value in an issue or public discussion.

## Reporting a security concern

Please do not publish exploit details, private data or working attack instructions in a public issue. Use the repository owner's verified private contact or the platform's private vulnerability-reporting feature if it is enabled. If no private channel is listed, open a minimal issue asking for a secure reporting route without including sensitive details.

## Privacy principles for future services

- Collect only data needed to operate the service.
- Explain what is collected and why before account registration.
- Restrict staff access by role and need.
- Keep authentication secrets server-side; never embed them in a mobile app or website bundle.
- Use short-lived session credentials, secure transport, rate limits and audit trails.
- Provide account/session revocation and a clear support process.
- Define retention and deletion rules before public launch.
- Do not publish player personal information, private moderation reports or private infrastructure details.

## Current status

These are project security guidelines, not a claim that production authentication, monitoring, incident response or privacy tooling is already deployed. Those systems remain release requirements.
