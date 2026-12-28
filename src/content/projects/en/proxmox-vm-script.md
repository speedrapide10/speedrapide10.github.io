---
title: "Bulk VM changes on Proxmox"
summary: "An interactive script that changes machine type, CPU model or display memory across many VMs safely."
order: 6
stack: [Bash, Proxmox VE]
repo: https://github.com/speedrapide10/Proxmox-Public-Scripts
---

## The problem

Changing the machine type or CPU model of one VM takes a few clicks. Doing it for twenty, with a shutdown and a snapshot each time, takes an evening and invites mistakes.

## What I built

An open source script that runs on the Proxmox host. Pick VMs from a numbered list or pass their IDs, choose the change, and confirm for all of them or one by one.

- It shuts a VM down only when a change is actually needed.
- It asks once what to do about snapshots, then applies the answer to the whole batch.
- A dry run shows what would happen.
- It ends with a list of anything that failed.

It is published under GPL-3.0, and issues are welcome.
