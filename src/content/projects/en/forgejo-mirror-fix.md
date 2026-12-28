---
title: "Forgejo mirror credential fix"
summary: "A workaround for a Forgejo bug that stopped private GitHub mirrors from syncing. Fixed upstream since, so I retired it."
order: 7
stack: [Bash, Forgejo, systemd]
repo: https://github.com/speedrapide10/forgejo-mirror-fix
---

## The problem

When you mirrored a private GitHub repository into Forgejo, the first clone worked and later syncs could fail with exit status 128. Forgejo used the access token once and did not store it for the background updates. The bug was [reported upstream](https://codeberg.org/forgejo/forgejo/issues/9629).

## What I built

A script that scans the Forgejo data directory, finds the mirrors with this problem and puts the credential back into their Git configuration.

- Every file it touches is backed up first.
- Ownership and permissions stay as they were.
- A silent mode and a systemd timer take care of new mirrors.
- A dry run lists the affected mirrors without editing them.

## What happened next

Forgejo has since fixed the bug. I removed the script and its timer from my own server in December 2026, because a workaround that outlives its bug is one more thing to maintain.
