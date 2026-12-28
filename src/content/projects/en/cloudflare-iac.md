---
title: "Cloudflare as code"
summary: "DNS, tunnels, firewall rules and access policies for several domains, with drift caught every week."
order: 2
stack: [OpenTofu, Cloudflare, Python, GitHub Actions]
---

## The problem

The Cloudflare dashboard makes it easy to change something and hard to know, six months later, what changed or why. Across several domains, that is a lot of undocumented security policy.

## What I built

Each domain is an isolated OpenTofu module covering its DNS, tunnels, zone settings, firewall rules and access policies. A change to one domain cannot affect another.

- **Two tokens.** Plans and audits use a read-only token. The one that can edit is loaded only while applying a plan I have already read.
- **Weekly drift check.** Every Monday, CI compares the main zones with the code.
- **Dashboard edits are not lost.** A sync job I start by hand reads live DNS, tunnels and rules, and opens a pull request with them. Access policies are not pulled, so a separate audit reports any that are missing from the code.
- **Exposure policy.** A list states which hostnames may be public. Tests fail if any other hostname is missing a login.

State lives in a locked R2 bucket, and new domains start from a hardened template. All of it fits within Cloudflare's free plans.
