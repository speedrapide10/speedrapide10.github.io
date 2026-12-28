---
title: "Modifications de VM en masse sur Proxmox"
summary: "Un script interactif qui change le type de machine, le modèle de CPU ou la mémoire vidéo de nombreuses VM, avec une simulation au préalable."
order: 6
stack: [Bash, Proxmox VE]
---

## Le problème

Changer le type de machine ou le modèle de CPU d’une VM prend quelques clics. Le faire pour vingt, avec un arrêt et un snapshot à chaque fois, prend une soirée et favorise les erreurs.

## Ce que j’ai mis en place

Un script qui s’exécute sur l’hôte Proxmox. On choisit les VM dans une liste numérotée ou par identifiant, puis le changement, et on confirme pour toutes ou une par une.

- Il n’arrête une VM que si un changement est réellement nécessaire.
- Il demande une seule fois quoi faire des snapshots, puis applique la réponse à tout le lot.
- Un essai à blanc montre ce qui se passerait.
- Il se termine par la liste de ce qui a échoué.
