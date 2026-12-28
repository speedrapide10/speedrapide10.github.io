---
title: "Automatisation du parc avec Ansible"
summary: "Neuf hôtes de production décrits par seize rôles Ansible, du premier démarrage à la reprise après sinistre."
order: 2
stack: [Ansible, Proxmox VE, Debian, GitHub Actions]
---

## Le problème

Trois hyperviseurs, quatre hôtes Docker, un NAS et un serveur de sauvegarde. Configurée à la main, chaque machine devient peu à peu unique, et la reconstruire oblige à se rappeler ce qu’on a fait deux ans plus tôt.

## Ce que j’ai mis en place

Un seul playbook amène tout le parc à l’état attendu : correctifs, politique SSH, fail2ban, réglages du noyau, certificats, scripts de supervision et sauvegardes. Des playbooks plus petits traitent une seule tâche sur un seul hôte.

Le plus intéressant est ce qu’il refuse de faire :

- Les hyperviseurs ne se mettent jamais à jour seuls : un nouveau noyau ne peut pas redémarrer un nœud en pleine nuit.
- Un hyperviseur dont les machines tournent n’est pas redémarré, sauf dérogation explicite.
- S’il manque un secret, l’exécution s’arrête. Une configuration vide ne remplace pas une configuration qui marche.
- Les réglages propres au matériel d’une machine sont désactivés par défaut, pour ne pas bloquer sa remplaçante.
- Une restauration exige un hôte nommé et une confirmation explicite, et n’écrase jamais la configuration du cluster.

## Comment c’est testé

Des contrôles statiques et des tests unitaires tournent en CI à chaque push. Les playbooks sont ensuite essayés sur un cluster Proxmox imbriqué, sous snapshot, avant la production. Un rapport séparé liste les hôtes qui ont dérivé du code, sans rien modifier.
