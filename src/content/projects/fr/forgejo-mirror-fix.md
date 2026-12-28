---
title: "Correctif des miroirs Forgejo"
summary: "Un contournement pour un bug de Forgejo qui bloquait la synchronisation des miroirs GitHub privés. Corrigé depuis par le projet, je l’ai donc retiré."
order: 7
stack: [Bash, Forgejo, systemd]
repo: https://github.com/speedrapide10/forgejo-mirror-fix
---

## Le problème

Quand on créait dans Forgejo le miroir d’un dépôt GitHub privé, le premier clone fonctionnait, puis les synchronisations pouvaient échouer avec le code 128. Forgejo utilisait le jeton d’accès une fois et ne le conservait pas pour les mises à jour. Le bug a été [signalé au projet](https://codeberg.org/forgejo/forgejo/issues/9629).

## Ce que j’ai mis en place

Un script qui parcourt le répertoire de données de Forgejo, trouve les miroirs concernés et remet l’identifiant dans leur configuration Git.

- Chaque fichier modifié est d’abord sauvegardé.
- Le propriétaire et les permissions sont conservés.
- Un mode silencieux et un timer systemd s’occupent des nouveaux miroirs.
- Un essai à blanc liste les miroirs concernés sans les modifier.

## La suite

Forgejo a depuis corrigé le bug. J’ai retiré le script et son timer de mon serveur en décembre 2026 : un contournement qui survit à son bug n’est qu’une chose de plus à maintenir.
