---
title: "Cloudflare en infrastructure as code"
summary: "DNS, tunnels, règles de pare-feu et politiques d’accès pour plusieurs domaines, avec un contrôle des écarts chaque semaine."
order: 1
stack: [OpenTofu, Cloudflare, Python, GitHub Actions]
---

## Le problème

Dans l’interface Cloudflare, il est facile de changer un réglage et difficile de savoir, six mois plus tard, ce qui a changé et pourquoi. Sur plusieurs domaines, cela représente beaucoup de règles de sécurité non documentées.

## Ce que j’ai mis en place

Chaque domaine est un module OpenTofu isolé qui couvre son DNS, ses tunnels, ses réglages, ses règles de pare-feu et ses politiques d’accès. Modifier un domaine ne peut pas en affecter un autre.

- **Deux jetons.** Les plans et les audits utilisent un jeton en lecture seule. Celui qui peut modifier n’est chargé que pour appliquer un plan que j’ai déjà lu.
- **Contrôle hebdomadaire.** Tous les lundis, la CI compare les zones principales avec le code.
- **Les modifications manuelles ne sont pas perdues.** Une tâche que je lance à la main lit le DNS, les tunnels et les règles en place, puis ouvre une pull request contenant ces changements. Les politiques Access ne sont pas récupérées : un audit séparé signale celles qui manquent dans le code.
- **Politique d’exposition.** Une liste indique quels noms d’hôte peuvent être publics. Les tests échouent si un autre nom est accessible sans authentification.

## Le parcours d’une requête

L’ordre des règles compte autant que les règles. Sur le domaine principal, une requête les rencontre ainsi :

1. **Appareils de confiance.** Un ordinateur qui présente un certificat client valide évite les filtres suivants, mais jamais l’authentification.
2. **Pays.** Les requêtes venant de l’étranger reçoivent un challenge, pas un blocage, sauf sur les quelques sites destinés à tous.
3. **Bruit connu.** Les scanners, les user agents vides, les robots d’IA et les requêtes vers des fichiers cachés comme `/.env` sont bloqués.
4. **Limite de débit.** Une limite par adresse. Les images, styles et scripts ne sont pas comptés : le chargement normal d’une page ne la déclenche pas.
5. **Authentification.** Les pages d’administration sont derrière Access, avec des passkeys et un code à usage unique en secours. C’est une couche distincte : une faille dans les filtres n’ouvre pas une page d’administration.

C’est la première règle qui m’a le plus appris. Cloudflare indique `cert_verified` comme vrai même pour un certificat révoqué : seule, cette condition continuerait de faire confiance à un ordinateur volé.

```hcl
# Trusted devices skip the rules below. They never skip the login.
action     = "skip"
expression = "cf.tls_client_auth.cert_verified and not cf.tls_client_auth.cert_revoked"
```

Un test protège désormais ce détail, pour que personne ne le supprime en simplifiant :

```python
def test_waf_skip_rules(self):
    ...
    if "cert_verified" in text:
        self.assertIn("not cf.tls_client_auth.cert_revoked", text, "revoked certificates would pass")
```

HSTS est défini nom par nom et reste désactivé pour la zone entière, car il rendrait inaccessible tout nom qui ne répond pas en HTTPS.

## L’exploitation au quotidien

L’état est stocké dans un bucket R2 avec verrouillage, et les nouveaux domaines partent d’un modèle durci. L’ensemble tient dans les offres gratuites de Cloudflare, et un test échoue si une zone dépasse son quota de règles.
