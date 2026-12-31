---
layout: page
title: Picto Rush
permalink: /jeux/picto-rush/
nav: false
---

[← Tous les jeux]({{ '/projects/jeux/' | relative_url }})

Idée issue de [ce reel Instagram](https://www.instagram.com/reel/DhEFLdXMFXN/) de [@gouinewin](https://www.instagram.com/gouinewin/) et précisé [ici](https://www.instagram.com/reel/DgvG658pfui/) par [@le_double_jeu](https://www.instagram.com/le_double_jeu/).

### 🎨 Comment jouer ?

1. **Préparation** : chacun numérote les cases de sa feuille, une par mot.
2. **Dessin** : le site annonce des numéros et des mots dans le désordre. Faites un croquis rapide de chaque mot dans la bonne case.
3. **Manches** : crayons posés, le site tire un numéro. La première personne qui donne le mot correspondant remporte la manche.

<link rel="stylesheet" href="{{ '/assets/css/games.css' | relative_url }}">

<div id="picto" class="game">
  <div id="p-setup">
    <p>Préparez une feuille avec des cases numérotées.</p>
    <label for="p-time">Temps par mot : <b id="p-timeval">2.5</b> s</label>
    <input type="range" id="p-time" min="1" max="6" step="0.5" value="2.5">
    <label><input type="checkbox" value="fr" checked> Français</label>
    <label><input type="checkbox" value="de"> Deutsch</label>
    {% include liste_mots.html defaut="famille" %}
    <details><summary>Maître du jeu : mes mots</summary>
      <textarea id="p-own" rows="8" style="width:100%" placeholder="Un mot par ligne (ou mot = Wort). La banque complète jusqu’au nombre de mots choisi."></textarea>
    </details>
    <label><input type="checkbox" id="p-audio" checked> Audio</label>
    <label><input type="checkbox" id="p-text"> Afficher les mots pendant le dessin</label>
    <label>Ordre des langues
      <select id="p-order">
        <option value="alterne">Fr, De, Fr, De…</option>
        <option value="blocs">Tout en Fr, puis tout en De</option>
      </select>
    </label>
    <button type="button" id="p-start" class="primary">Commencer à dessiner</button>
  </div>
  <label>Nombre de mots <input type="number" id="p-count" min="5" max="60" value="20"></label>
  <div id="p-game" hidden>
    <p id="p-status" role="status"></p>
    <button type="button" id="p-num" title="Répéter"></button>
    <p id="p-word"></p>
    <button type="button" id="p-show">Voir le mot</button>
    <button type="button" id="p-next" class="primary"></button>
    <button type="button" id="p-quit">Nouvelle partie</button>
  </div>
</div>

<script src="{{ '/assets/jeux/picto-rush.js' | relative_url }}"></script>
