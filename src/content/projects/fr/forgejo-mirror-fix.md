---
title: "Correctif des miroirs Forgejo"
summary: "Un contournement pour un bug qui empêche les miroirs GitHub privés de se synchroniser."
order: 7
stack: [Bash, Forgejo, systemd]
repo: https://github.com/speedrapide10/forgejo-mirror-fix
---

## Le problème

Quand on crée dans Forgejo le miroir d’un dépôt GitHub privé, le premier clone fonctionne, puis les synchronisations peuvent échouer avec le code 128. Forgejo utilise le jeton d’accès une fois et ne le conserve pas pour les mises à jour. Le bug est [signalé au projet](https://codeberg.org/forgejo/forgejo/issues/9629).

## Ce que j’ai mis en place

Un script qui parcourt le répertoire de données de Forgejo, trouve les miroirs concernés et remet l’identifiant dans leur configuration Git.

- Chaque fichier modifié est d’abord sauvegardé.
- Le propriétaire et les permissions sont conservés.
- Un mode silencieux et un timer systemd s’occupent des nouveaux miroirs.
- Un essai à blanc liste les miroirs concernés sans les modifier.
