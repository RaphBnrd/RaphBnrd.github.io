---
layout: page
title: À l’envers
permalink: /jeux/a-l-envers/
nav: false
---

[← Tous les jeux]({{ '/projects/jeux/' | relative_url }})

Idée issue de [ce reel Instagram](https://www.instagram.com/reel/DgfwZgVtdkO/) de [@gouinewin](https://www.instagram.com/gouinewin).

### 🎙️ Comment jouer ?

1. **Joueur A** : enregistre une phrase secrète (10 secondes max). Attention, B ne doit pas écouter !
2. **Joueur B** : écoute la phrase à l'envers, puis enregistre sa propre imitation de ce qu'il vient d'entendre.
3. **Révélation** : écoutez l'enregistrement de B à l'envers pour retrouver la phrase originale. Quand il pense avoir trouvé, on écoute la phrase originale de A pour vérifier.

<link rel="stylesheet" href="{{ '/assets/css/games.css' | relative_url }}">

<div id="rev" class="game">
  <h2>Joueur A</h2>
  <div>
    <button type="button" class="tile" id="recA" style="--c:#ffc8dd;--s:#eaa0bd"></button>
    <button type="button" class="redo" id="redoA" hidden>↻ Refaire</button>
  </div>
  <div><button type="button" class="tile" id="revA" style="--c:#cdb4f6;--s:#a98fda" disabled><span>⏪</span> À l’envers</button></div>
  <h2>Joueur B</h2>
  <div>
    <button type="button" class="tile" id="recB" style="--c:#bde0fe;--s:#8fbfe8" disabled></button>
    <button type="button" class="redo" id="redoB" hidden>↻ Refaire</button>
  </div>
  <div><button type="button" class="tile" id="revB" style="--c:#b9ebc9;--s:#8acda1" disabled><span>⏪</span> À l’envers</button></div>
  <p id="rev-msg" role="status"></p>
</div>

<script src="{{ '/assets/jeux/reverse-game.js' | relative_url }}"></script>
