---
title: "Ansible fleet automation"
summary: "Nine production hosts described in fifteen Ansible roles, from first boot to disaster recovery."
order: 1
stack: [Ansible, Proxmox VE, Debian, GitHub Actions]
---

## The problem

Three hypervisors, four Docker hosts, a NAS and a backup server. Set up by hand, each one slowly becomes unique, and rebuilding one means remembering what you did two years ago.

## What I built

One playbook brings the whole fleet to its expected state. It covers patching, SSH policy, fail2ban, kernel tuning, certificates, monitoring scripts and backups. Smaller playbooks handle a single job on a single host.

The interesting part is what it refuses to do:

- Hypervisors never update themselves unattended, so a new kernel cannot reboot a node overnight.
- A hypervisor with running guests is not rebooted unless I override the check.
- If a secret is missing, the play stops. It does not deploy an empty config over a working one.
- Tuning made for one machine's hardware stays off by default, so it cannot break its replacement.
- A restore needs both a named host and an explicit confirmation flag, and it never overwrites the cluster configuration.

## How it is tested

Static checks and unit tests run in CI on every push. Playbooks are then tried on a nested Proxmox cluster, under snapshot, before they reach production. A separate report lists which hosts have drifted from the code without changing anything.
