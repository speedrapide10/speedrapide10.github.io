---
title: "Cloudflare sous forme de code"
summary: "DNS, tunnels, règles de pare-feu et politiques d’accès pour plusieurs domaines, avec un contrôle des écarts chaque semaine."
order: 2
stack: [OpenTofu, Cloudflare, Python, GitHub Actions]
---

## Le problème

Dans l’interface Cloudflare, il est facile de changer un réglage et difficile de savoir, six mois plus tard, ce qui a changé et pourquoi. Sur plusieurs domaines, cela représente beaucoup de règles de sécurité non documentées.

## Ce que j’ai construit

Chaque domaine est un module OpenTofu isolé qui couvre son DNS, ses tunnels, ses réglages, ses règles de pare-feu et ses politiques d’accès. Modifier un domaine ne peut pas en affecter un autre.

- **Deux jetons.** Les plans et les audits utilisent un jeton en lecture seule. Celui qui peut modifier n’est chargé que pour appliquer un plan que j’ai déjà lu.
- **Contrôle hebdomadaire.** La CI compare les zones réelles avec le code tous les lundis.
- **Les modifications manuelles ne sont pas perdues.** Un script lit la configuration réelle et ouvre une pull request avec.
- **Politique d’exposition.** Une liste indique quels noms d’hôte peuvent être publics. Les tests échouent si un autre nom est accessible sans authentification.

L’état est stocké dans un bucket R2 avec verrouillage, et les nouveaux domaines partent d’un modèle durci. L’ensemble tient dans les offres gratuites de Cloudflare.
