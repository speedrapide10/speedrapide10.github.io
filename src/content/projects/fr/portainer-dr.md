---
title: "Sauvegarde et restauration Portainer"
summary: "Les stacks de conteneurs sont versionnées dans Git et peuvent être reconstruites sur un hôte vide."
order: 5
stack: [Bash, Docker, Portainer, Forgejo]
---

## Le problème

Portainer range les fichiers Compose dans son propre volume, dans des dossiers numérotés. Si ce volume est perdu, il faut reconstruire chaque service de mémoire.

## Ce que j’ai mis en place

**Sauvegarde.** Sur chaque hôte Docker, une tâche trouve les stacks, associe les dossiers numérotés à leur vrai nom et enregistre les changements des stacks marquées dans un dépôt Forgejo auto-hébergé.

**Restauration.** Un second script liste ce qui est disponible pour un hôte et recrée les stacks par l’API de Portainer. Elles apparaissent dans l’interface comme si elles y avaient été créées.

## Les détails qui comptent

- La première exécution sur un hôte sauvegarde tout. Ensuite, une stack est incluse si son fichier Compose est marqué pour la sauvegarde : une nouvelle stack a donc besoin de sa marque.
- Une stack n’est retirée de la sauvegarde que si toutes celles de l’hôte ont pu être identifiées. Sinon, un mauvais chemin ressemblerait à une suppression massive.
- Quand deux hôtes poussent en même temps, la tâche fait un rebase. En cas de conflit, elle l’annule et garde l’état local.
- À la restauration, les stacks existantes sont ignorées. Les écraser demande une option et un « yes » tapé au clavier.
- Les échecs partent sur Mattermost. Un heartbeat optionnel couvre le cas le plus gênant : la tâche qui a cessé de tourner en silence.
- Les deux scripts ont un mode d’essai à blanc.
