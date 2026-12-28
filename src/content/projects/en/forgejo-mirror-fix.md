---
title: "Forgejo mirror credential fix"
summary: "A workaround for an upstream bug that makes private GitHub mirrors stop syncing."
order: 7
stack: [Bash, Forgejo, systemd]
repo: https://github.com/speedrapide10/forgejo-mirror-fix
---

## The problem

When you mirror a private GitHub repository into Forgejo, the first clone works and later syncs can fail with exit status 128. Forgejo uses the access token once and does not store it for the background updates. The bug is [reported upstream](https://codeberg.org/forgejo/forgejo/issues/9629).

## What I built

A script that scans the Forgejo data directory, finds the mirrors with this problem and puts the credential back into their Git configuration.

- Every file it touches is backed up first.
- Ownership and permissions stay as they were.
- A silent mode and a systemd timer take care of new mirrors.
- A dry run lists the affected mirrors without editing them.
