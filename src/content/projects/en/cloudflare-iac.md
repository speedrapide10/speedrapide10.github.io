---
title: "Cloudflare as code"
summary: "DNS, tunnels, firewall rules and access policies for several domains, with drift caught every week."
order: 1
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

## What a request goes through

The order of the rules matters as much as the rules. On the main domain, a request meets them in this order:

1. **Trusted devices.** A laptop that presents a valid client certificate skips the filters below, but never the login.
2. **Country.** Requests from abroad get a managed challenge, not a block, except on the few sites meant for everyone.
3. **Known noise.** Scanners, empty user agents, AI crawlers and requests for hidden files such as `/.env` are blocked.
4. **Rate limit.** One limit per address. Images, styles and scripts are not counted, so a normal page load does not trip it.
5. **Login.** Admin pages sit behind Access, with passkeys and a one-time code as fallback. It is a separate layer: a gap in the filters does not open an admin page.

The first rule taught me the most. Cloudflare reports `cert_verified` as true for a revoked certificate too, so on its own it would keep trusting a stolen laptop:

```hcl
# Trusted devices skip the rules below. They never skip the login.
action     = "skip"
expression = "cf.tls_client_auth.cert_verified and not cf.tls_client_auth.cert_revoked"
```

A test now guards that detail, so nobody can simplify it away:

```python
def test_waf_skip_rules(self):
    ...
    if "cert_verified" in text:
        self.assertIn("not cf.tls_client_auth.cert_revoked", text, "revoked certificates would pass")
```

HSTS is set per hostname and stays off for the whole zone, because it would lock visitors out of any name that does not serve HTTPS.

## How it is run

State lives in a locked R2 bucket, and new domains start from a hardened template. All of it fits within Cloudflare's free plans, and a test fails when a zone goes over its rule quota.
