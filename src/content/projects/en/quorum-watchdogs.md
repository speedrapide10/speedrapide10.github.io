---
title: "Self-healing for a two-node cluster"
summary: "Watchdogs that keep guests running when a Proxmox node disappears, without risking split-brain."
order: 5
stack: [Bash, Proxmox VE, Corosync, systemd]
---

## The problem

A Proxmox cluster needs a majority of votes. With two nodes, losing one leaves one vote out of two, which is not a majority, so the healthy node stops managing its guests as well.

The usual fix is to lower the expected votes by hand. Automating it carelessly is dangerous: if both nodes are alive but cannot see each other, both would take charge.

## What I built

A monitor on each clustered node handles exactly one case, a single survivor, and looks for proof before acting:

1. Is quorum really lost, and is this the only node online?
2. Can this node still reach the gateway? If it cannot, it is the isolated one, so it does nothing and raises an alert.
3. If it can, it lowers the expected votes to 1 and the guests carry on.
4. When the other node returns, it clears its state and reports the recovery.

Two companions follow the same approach. One checks the gateway and then public DNS before reloading a node's network. The other tests real writes on NFS storage, restarts the service if it hangs, and backs off for ten minutes to avoid a restart loop.
