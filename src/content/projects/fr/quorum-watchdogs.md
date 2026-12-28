---
title: "Autoréparation d’un cluster à deux nœuds"
summary: "Des watchdogs qui gardent les machines en marche quand un nœud Proxmox disparaît, sans risque de split-brain."
order: 5
stack: [Bash, Proxmox VE, Corosync, systemd]
---

## Le problème

Un cluster Proxmox a besoin d’une majorité de voix. À deux nœuds, en perdre un laisse une voix sur deux, ce qui n’est pas une majorité : le nœud sain cesse lui aussi de gérer ses machines.

La solution habituelle est d’abaisser à la main le nombre de voix attendues. L’automatiser sans précaution est dangereux : si les deux nœuds sont actifs mais ne se voient plus, chacun prendrait la main.

## Ce que j’ai construit

Sur chaque nœud du cluster, un moniteur traite un seul cas, celui du survivant unique, et cherche des preuves avant d’agir :

1. Le quorum est-il vraiment perdu, et ce nœud est-il le seul en ligne ?
2. Ce nœud joint-il encore la passerelle ? Sinon, c’est lui qui est isolé : il ne fait rien et envoie une alerte.
3. Si oui, il abaisse les voix attendues à 1 et les machines continuent.
4. Quand l’autre nœud revient, il efface son état et signale le rétablissement.

Deux autres scripts suivent la même logique. Le premier teste la passerelle puis des DNS publics avant de recharger le réseau d’un nœud. Le second teste de vraies écritures sur le stockage NFS, relance le service s’il se bloque, puis attend dix minutes pour éviter une boucle de redémarrages.
