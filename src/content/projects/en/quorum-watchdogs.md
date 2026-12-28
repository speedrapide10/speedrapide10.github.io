---
title: "Self-healing for a two-node cluster"
summary: "A quorum monitor that keeps guests manageable when a Proxmox node dies, and refuses to act if the other node still answers."
order: 3
stack: [Bash, Proxmox VE, Corosync, systemd]
---

## The problem

A Proxmox cluster needs a majority of votes. With two nodes, losing one leaves one vote out of two, which is not a majority, so the healthy node stops managing its guests as well.

The usual fix is to lower the expected votes by hand. Automating it carelessly is dangerous: if both nodes are alive but cannot see each other, both would take charge.

## What I built

A monitor designed to run on both nodes of the cluster. It handles exactly one case, a single survivor, and looks for reasons not to act:

1. Has the node just booted? Then it waits, because it may still be joining the cluster.
2. Can it read the cluster state at all? If not, it never touches the votes.
3. Can it reach the gateway? If not, it is the isolated one, so it stops and raises an alert.
4. Does the other node answer on any cluster address? Then that node is alive and only the cluster link is down, so it stops and raises an alert.
5. Only then does it lower the expected votes to 1.

Step 4 is the one that matters most. Without it, a broken cluster link would leave two nodes that both reach the gateway and both take over:

```bash
# Print the first cluster address (any corosync ring) of another node that answers ping.
find_alive_peer() {
    local own addr
    own=$(ip -o addr show | awk '{sub(/\/.*/, "", $4); print $4}')
    while read -r addr; do
        [[ -z "$addr" ]] && continue
        grep -qxF "$addr" <<< "$own" && continue
        if ping -c 2 -W 1 -q "$addr" >/dev/null 2>&1; then
            echo "$addr"
            return 0
        fi
    done < <(awk '/^[[:space:]]*ring[0-9]+_addr:/ {print $2}' "$CLUSTER_CONF")
    return 1
}
```

Alerts go to Mattermost, which runs on a guest of the same cluster. If it cannot be reached, the alert is queued and sent by email.

## What it does not solve

A node that is alive but unreachable on every address looks exactly like a dead one. Ruling that out takes a third vote or fencing. This monitor makes a two-node cluster safer, not equivalent to a three-node one.

## Two companions

- The network watchdog checks the gateway and then public DNS before it reloads a node's network.
- The NFS watchdog restarts the storage service when it stops, but only after a write test shows the disks are healthy. After three restarts it pauses for ten minutes.
