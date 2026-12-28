---
title: "Amorçage SSH des nouveaux hôtes"
summary: "Un script shell POSIX qui rend un hôte Linux neuf accessible à Ansible, et revient en arrière si vous perdez l’accès."
order: 5
stack: [POSIX sh, SSH, Docker, systemd]
repo: https://forgejo-ui.speednight.win/SpeedRapide10/hss-import
---

## Le problème

Ansible a besoin de SSH, de clés, de Python et de sudo avant de pouvoir agir. Les installer à la main est répétitif, et une seule erreur dans la configuration SSH vous fait perdre l’accès à la machine.

## Ce que j’ai construit

Un script unique qui installe une liste figée de clés publiques, les paquets nécessaires, une règle sudo et une politique SSH par clé uniquement. Une seconde exécution ne change rien.

- **Il s’annule tout seul.** Via SSH, il arme un minuteur de cinq minutes avant d’imposer la connexion par clé. Sans confirmation que l’accès fonctionne encore, il revient en arrière.
- **Il vérifie d’abord.** La règle sudo et la configuration SSH sont validées avant d’être appliquées.
- **Il révoque.** Les clés sont dans un bloc géré. Retirée de la liste, une clé disparaît de l’hôte à l’exécution suivante ; les clés hors du bloc ne sont pas touchées.
- **Il est figé.** Chaque version contient l’empreinte de sa liste de clés, qui ne peut donc pas être remplacée en transit.

## Comment c’est testé

Une suite de bout en bout tourne en conteneurs sur Debian, Ubuntu, Rocky Linux, openSUSE, Arch et Alpine, car le script doit fonctionner aussi bien avec dash et bash qu’avec BusyBox.
