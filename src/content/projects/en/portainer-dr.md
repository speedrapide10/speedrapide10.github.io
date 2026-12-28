---
title: "Portainer backup and restore"
summary: "Container stacks are versioned in Git and can be rebuilt on an empty host."
order: 5
stack: [Bash, Docker, Portainer, Forgejo]
---

## The problem

Portainer keeps Compose files in its own data volume, in numbered folders. Lose the volume and you have to rebuild each service from memory.

## What I built

**Backup.** A job on each Docker host finds the stacks, matches the numbered folders to their real names and commits what changed in the tagged ones to a self-hosted Forgejo repository.

**Restore.** A second script lists what is available for a host and recreates the stacks through the Portainer API, so they show up in the dashboard as if they had been made there.

## The details that matter

- The first run on a host saves everything. After that, a stack is included when its Compose file is tagged for backup, so a new stack needs its tag.
- A stack is only pruned from the backup when every stack on the host could be identified. A wrong path would otherwise look like a mass deletion.
- When two hosts push at once, the job rebases. If that conflicts, it backs out and keeps the local state.
- Existing stacks are skipped on restore. Overwriting them takes a flag and a typed "yes".
- Failures go to Mattermost. An optional heartbeat covers the worse case, where the job quietly stopped running.
- Both scripts have a dry run.
