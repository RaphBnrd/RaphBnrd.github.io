/* Logique de partie : les données persistées sont le token et les choix.
 * Les observations sont recalculées en rejouant la séquence depuis le début.
 */
(function (global) {
  "use strict";

  const SITE_COUNT = 50;
  const OCCUPIED_COUNT = 15;
  const MAX_DAYS = 3;
  const STORAGE_PREFIX = "atelier-loups-v1:";

  function normalizeToken(token) {
    return String(token || "").trim().toUpperCase().replace(/\s+/g, "");
  }

  function createToken() {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const bytes = new Uint8Array(8);
    if (global.crypto && global.crypto.getRandomValues) {
      global.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
    }
    const chars = Array.from(bytes, byte => alphabet[byte % alphabet.length]);
    return "LOUP-" + chars.slice(0, 4).join("") + "-" + chars.slice(4).join("");
  }

  function emptyGame(token) {
    return { version: 1, token: normalizeToken(token), allocations: [] };
  }

  function validAllocation(allocation) {
    return allocation &&
      Number.isInteger(allocation.queyrasCameras) &&
      Number.isInteger(allocation.ecrinsCameras) &&
      allocation.queyrasCameras >= 0 &&
      allocation.ecrinsCameras >= 0 &&
      allocation.queyrasCameras + allocation.ecrinsCameras === 10;
  }

  function validateGame(data, expectedToken) {
    if (!data || data.version !== 1 || normalizeToken(data.token) !== expectedToken ||
        !Array.isArray(data.allocations) || data.allocations.length > MAX_DAYS ||
        !data.allocations.every(validAllocation)) {
      throw new Error("Fichier de partie invalide ou incompatible.");
    }
    return {
      version: 1,
      token: expectedToken,
      allocations: data.allocations.map(item => ({
        queyrasCameras: item.queyrasCameras,
        ecrinsCameras: item.ecrinsCameras
      }))
    };
  }

  function simulate(token, allocations) {
    const random = global.WolfRandom.mulberry32(global.WolfRandom.hashString(normalizeToken(token)));

    // Chaque zone possède 15 sites occupés fixes parmi ses 50 sites.
    // Les sites sont propres à la partie et restent identiques pendant les 3 jours.
    const queyrasOccupied = new Set(
      global.WolfRandom.shuffleInPlace(Array.from({ length: SITE_COUNT }, (_, i) => i), random)
        .slice(0, OCCUPIED_COUNT)
    );
    const ecrinsOccupied = new Set(
      global.WolfRandom.shuffleInPlace(Array.from({ length: SITE_COUNT }, (_, i) => i), random)
        .slice(0, OCCUPIED_COUNT)
    );

    return allocations.map((allocation, index) => {
      // On repart des 50 sites chaque jour : remise complète entre les journées.
      const qSites = global.WolfRandom.sampleWithoutReplacement(SITE_COUNT, allocation.queyrasCameras, random);
      const eSites = global.WolfRandom.sampleWithoutReplacement(SITE_COUNT, allocation.ecrinsCameras, random);
      return {
        day: index + 1,
        queyrasCameras: allocation.queyrasCameras,
        ecrinsCameras: allocation.ecrinsCameras,
        queyrasWolves: qSites.filter(site => queyrasOccupied.has(site)).length,
        ecrinsWolves: eSites.filter(site => ecrinsOccupied.has(site)).length
      };
    });
  }

  function storageKey(token) {
    return STORAGE_PREFIX + normalizeToken(token);
  }

  function loadGame(token) {
    const normalized = normalizeToken(token);
    if (!normalized) return emptyGame(normalized);
    try {
      const raw = localStorage.getItem(storageKey(normalized));
      if (!raw) return emptyGame(normalized);
      return validateGame(JSON.parse(raw), normalized);
    } catch (error) {
      console.warn("Impossible de charger la partie locale :", error);
      return emptyGame(normalized);
    }
  }

  function saveGame(game) {
    localStorage.setItem(storageKey(game.token), JSON.stringify(game));
  }

  function addDay(game, queyrasCameras, ecrinsCameras) {
    if (game.allocations.length >= MAX_DAYS) throw new Error("Les trois jours ont déjà été joués.");
    const allocation = { queyrasCameras, ecrinsCameras };
    if (!validAllocation(allocation)) throw new Error("Il faut répartir exactement 10 caméras.");
    const next = {
      version: 1,
      token: game.token,
      allocations: game.allocations.concat([allocation])
    };
    saveGame(next);
    return { game: next, results: simulate(next.token, next.allocations) };
  }

  global.WolfGame = {
    MAX_DAYS,
    createToken,
    normalizeToken,
    emptyGame,
    loadGame,
    saveGame,
    simulate,
    addDay,
    validateGame
  };
})(window);
