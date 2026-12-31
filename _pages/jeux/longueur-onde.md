---
layout: page
title: Longueur d’onde
permalink: /jeux/longueur-onde/
nav: false
---

[← Tous les jeux]({{ '/projects/jeux/' | relative_url }})

Jeu original : [Longueur d'onde - Wavelength](https://www.wavelength.zone/).

### 📡 Comment jouer ?

1. **Donneur d’indice** : affiche la cible à l’abri des regards, la cache, puis donne un indice qui la situe entre les deux extrêmes de la carte.
2. **Les autres** : débattent, puis placent l’aiguille là où ils pensent que se trouve la cible.
3. **Révélation** : validez. Plus vous êtes près du centre, plus vous marquez (4, 3, 2 ou 0 points).

<link rel="stylesheet" href="{{ '/assets/css/games.css' | relative_url }}">

<details class="game">
  <summary>Créer ma carte</summary>
  <label>À gauche <input id="w-left" placeholder="Le plus marseillais"></label>
  <label>À droite <input id="w-right" placeholder="Le plus parisien"></label>
  <button type="button" id="w-own" class="primary">Jouer cette carte</button>
</details>

<div class="game">
  <p>Le donneur d’indice regarde la cible, la cache, puis dit un indice. Les autres placent l’aiguille.</p>
  <h2 id="w-card"></h2>
  <svg id="w-dial" data-cartes="{{ '/assets/jeux/listes/liste_gradients.txt' | relative_url }}" viewBox="0 0 300 170" role="slider" tabindex="0" aria-label="Aiguille" aria-valuemin="0" aria-valuemax="100"></svg>
  <p id="w-msg" role="status"></p>
  <button type="button" id="w-peek">Voir / cacher la cible</button>
  <button type="button" id="w-ok" class="primary">Valider</button>
  <button type="button" id="w-next">Carte suivante</button>
</div>
<script src="{{ '/assets/jeux/longueur-onde.js' | relative_url }}"></script>
