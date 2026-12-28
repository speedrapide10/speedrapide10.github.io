---
title: "Autoréparation d’un cluster à deux nœuds"
summary: "Un script de surveillance du quorum, conçu pour garder les machines administrables quand un nœud Proxmox tombe. Il refuse d’agir si l’autre nœud répond encore."
order: 3
stack: [Bash, Proxmox VE, Corosync, systemd]
---

**État :** testé sur un cluster Proxmox imbriqué. Le déploiement sur les deux nœuds de production reste à faire.

## Le problème

Un cluster Proxmox a besoin d’une majorité de voix. À deux nœuds, en perdre un laisse une voix sur deux, ce qui n’est pas une majorité : le nœud sain cesse lui aussi d’administrer ses machines.

La solution habituelle est d’abaisser à la main le nombre de voix attendues. L’automatiser sans précaution est dangereux : si les deux nœuds sont actifs mais ne se voient plus, chacun prendrait la main.

## Ce que j’ai mis en place

Un script de surveillance qui tourne sur les deux nœuds d’un cluster. Il traite un seul cas, celui du survivant unique, et cherche des raisons de ne pas agir :

1. Le nœud vient-il de démarrer ? Il attend, car il est peut-être en train de rejoindre le cluster.
2. L’état du cluster est-il lisible ? Sinon, il ne touche jamais aux voix.
3. La passerelle répond-elle ? Sinon, c’est lui qui est isolé : il s’arrête et envoie une alerte.
4. L’autre nœud répond-il sur une de ses adresses de cluster ? Dans ce cas il est actif et seul le lien du cluster est coupé : le script s’arrête et envoie une alerte.
5. Alors seulement, il abaisse les voix attendues à 1.

L’étape 4 est la plus importante. Sans elle, une coupure du lien laisserait deux nœuds qui joignent tous deux la passerelle et prennent tous deux la main :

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

Les alertes partent sur Mattermost, qui tourne sur une machine du même cluster. S’il est injoignable, l’alerte est mise en attente et envoyée par e-mail.

## Quand le nœud revient

Le contrôle s’exécute toutes les deux minutes. Une fois l’autre nœud de retour, Corosync compte de nouveau les deux voix. Le script attend de voir deux nœuds avant d’effacer son état, car un nœud seul dont les voix ont été abaissées annonce lui aussi un quorum valide.

## Comment c’est testé

Un test automatisé exécute la vraie unité systemd sur un cluster Proxmox imbriqué de trois nœuds. Il arrête Corosync sur les autres nœuds, puis vérifie une à une les raisons de ne pas agir : nœud tout juste démarré, état du cluster illisible, passerelle injoignable, autre nœud qui répond encore. Il vérifie aussi que les voix reviennent ensuite à la normale, et que chaque événement produit une seule alerte, pas une par exécution.

## Ce que cela ne résout pas

Un nœud actif mais injoignable sur toutes ses adresses ressemble en tout point à un nœud mort. Pour lever ce doute, il faut du fencing ou une troisième voix. La réponse habituelle est un QDevice, un petit votant hébergé hors du cluster, et c’est la meilleure conception. Ce script rend plus sûr un cluster à deux nœuds qui n’en a pas, sans l’égaler à un cluster à trois nœuds.

## Deux scripts complémentaires

- Le watchdog réseau teste la passerelle puis des DNS publics avant de recharger le réseau d’un nœud.
- Le watchdog NFS relance le service de stockage quand il s’arrête, mais seulement après un test d’écriture qui confirme que les disques sont sains. Après trois relances, il fait une pause de dix minutes.
