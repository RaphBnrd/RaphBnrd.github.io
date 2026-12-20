# Atelier loups — intégration al-folio

## Installation

Copier le dossier `atelier-loups/` à la racine du dépôt al-folio.

Le fichier `atelier-loups/index.html` est une page Jekyll avec le front matter al-folio et crée l'URL :

`https://votre-site/atelier-loups/`

Les chemins CSS et JS utilisent le filtre Jekyll `relative_url`, donc ils fonctionnent aussi si le site est publié dans un sous-chemin.

## Fonctionnement

- Un token initialise le générateur pseudo-aléatoire déterministe.
- Les 15 sites occupés de chaque zone sont déterminés une fois par partie et restent fixes pendant les trois jours.
- Chaque journée, les sites sont rééchantillonnés sans remise dans chaque zone.
- Les sites sont remis à disposition au début du jour suivant.
- Les résultats sont recalculés depuis le token et la suite des allocations.
- `localStorage` conserve les allocations ; l'export JSON permet le transfert de partie.

## Attention sur le modèle pédagogique

Dans cette implémentation, les 15 sites occupés restent les mêmes pendant les trois jours. Cela correspond à une persistance parfaite à l'échelle des sites, et non à une simple tendance statistique à rester dans la zone. Si tu veux une autocorrélation temporelle imparfaite (par exemple une probabilité qu'un site reste occupé), il faudra faire évoluer le modèle.

## Confidentialité

C'est volontairement une application statique et inspectable. La composition des sacs est donc visible pour un élève qui lit le JavaScript. Le commentaire « troll » contient un lien Rickroll avec le paramètre `autoplay=1` ; les navigateurs et YouTube peuvent toutefois empêcher la lecture automatique selon leurs réglages.

## Test rapide

1. Ouvrir la page.
2. Noter le token.
3. Faire les trois tirages avec différentes répartitions.
4. Exporter le JSON.
5. Ouvrir une fenêtre privée ou un autre navigateur, importer le JSON et vérifier que les résultats sont identiques.
