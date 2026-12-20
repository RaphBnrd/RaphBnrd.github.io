/* Générateur pseudo-aléatoire déterministe et utilitaires de tirage.
 *
 * Petit message aux explorateurs du code :
 * chercher la composition des sacs plutôt que jouer, c'est tricher.
 * Les loups ont le sens de l'humour, eux aussi :
 * https://www.youtube.com/watch?v=dQw4w9WgXcQ&autoplay=1
 */
(function (global) {
  "use strict";

  function hashString(value) {
    let h = 2166136261;
    for (let i = 0; i < value.length; i += 1) {
      h ^= value.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    let state = seed >>> 0;
    return function () {
      state += 0x6D2B79F5;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffleInPlace(array, random) {
    for (let i = array.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  // Sélectionne k sites distincts sans remise, par Fisher-Yates partiel.
  function sampleWithoutReplacement(populationSize, count, random) {
    const sites = Array.from({ length: populationSize }, (_, index) => index);
    for (let i = 0; i < count; i += 1) {
      const j = i + Math.floor(random() * (populationSize - i));
      [sites[i], sites[j]] = [sites[j], sites[i]];
    }
    return sites.slice(0, count);
  }

  global.WolfRandom = {
    hashString,
    mulberry32,
    shuffleInPlace,
    sampleWithoutReplacement
  };
})(window);
