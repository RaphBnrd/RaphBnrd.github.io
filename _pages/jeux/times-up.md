---
layout: page
title: Time’s Up
permalink: /jeux/times-up/
nav: false
---

[← Tous les jeux]({{ '/projects/jeux/' | relative_url }})

Jeu original : [Time’s Up](https://shop.asmodee.fr/time-s-up-party-2-bleu-tupa02).

### ⏳ Comment jouer ?

1. **Manche 1** : faites deviner un maximum de mots à votre équipe en les décrivant librement, sans les prononcer.
2. **Manche 2** : mêmes mots, mais un seul mot d’indice chacun.
3. **Manche 3** : toujours les mêmes mots, uniquement en les mimant.

Les équipes jouent à tour de rôle contre le chrono. L’équipe qui a le plus de points à la fin gagne.

<link rel="stylesheet" href="{{ '/assets/css/games.css' | relative_url }}">

<div class="game">
  <div id="t-setup">
    <label>Équipes <input type="number" id="t-teams" min="2" max="8" value="2"></label>
    <label>Nombre de mots <input type="number" id="t-n" min="5" max="80" value="30"></label>
    <label>Secondes par tour <input type="number" id="t-time" min="10" max="120" value="30"></label>
    {% include liste_mots.html defaut="persos" %}
    <label>Mes mots (facultatif, un par ligne)<textarea id="t-own" rows="5"></textarea></label>
    <button type="button" id="t-start" class="primary">Commencer</button>
  </div>
  <div id="t-play" hidden>
    <p id="t-info"></p>
    <p class="big" id="t-word" role="status"></p>
    <button type="button" id="t-go" class="primary">Lancer le chrono</button>
    <button type="button" id="t-found" class="primary">Trouvé</button>
    <button type="button" id="t-skip">Passer</button>
    <p id="t-score"></p>
    <button type="button" id="t-quit">Nouvelle partie</button>
  </div>
</div>
<script src="{{ '/assets/jeux/times-up.js' | relative_url }}"></script>
