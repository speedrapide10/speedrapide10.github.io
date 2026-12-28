---
title: "SSH bootstrap for new hosts"
summary: "A POSIX shell script that makes a fresh Linux host reachable by Ansible, and rolls back if it locks you out."
order: 4
stack: [POSIX sh, SSH, Docker, systemd]
repo: https://forgejo-ui.speednight.win/SpeedRapide10/hss-import
---

## The problem

Ansible needs SSH, keys, Python and sudo before it can do anything. Setting those up by hand is repetitive, and one mistake in the SSH config locks you out of the machine.

## What I built

A single script that installs a pinned list of public keys, the required packages, a sudo rule and a key-only SSH policy. Running it twice changes nothing the second time.

- **It undoes itself.** Over SSH, it arms a five-minute timer before switching to key-only logins. If you do not confirm that you can still get in, it rolls back.
- **It checks first.** The sudo rule and the SSH config are validated before they take effect.
- **It revokes.** Keys sit in a managed block. Remove one from the list and it disappears from the host on the next run, while keys outside the block are left alone.
- **It is pinned.** Each release carries the checksum of its key list, so the list cannot be swapped in transit.

## How it is tested

An end-to-end suite runs in containers on Debian, Ubuntu, Rocky Linux, openSUSE, Arch and Alpine, because the script has to work under dash, bash and BusyBox alike.
