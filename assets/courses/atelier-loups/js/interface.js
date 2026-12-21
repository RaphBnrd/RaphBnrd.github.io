(function () {
  "use strict";

  const $ = id => document.getElementById(id);
  const tokenInput = $("wolf-token");
  const queyrasInput = $("wolf-queyras");
  const ecrinsInput = $("wolf-ecrins");
  let game;

  function render() {
    const results = WolfGame.simulate(game.token, game.allocations);
    const played = game.allocations.length;
    const nextDay = played + 1;

    $("wolf-progress").textContent = played + " / 3 jours joués";
    $("wolf-day-title").textContent = played >= 3 ? "Partie terminée" : "Jour " + nextDay;
    $("wolf-draw").disabled = played >= 3;
    $("wolf-draw").textContent = played >= 3 ? "Les trois jours ont été joués" : "Effectuer le tirage du jour " + nextDay;

    const historyBody = $("wolf-history-body");
    if (!results.length) {
      historyBody.innerHTML = '<tr><td colspan="5" class="wolf-empty">Aucun tirage pour le moment.</td></tr>';
    } else {
      historyBody.innerHTML = results.map(row =>
        "<tr>" +
          "<td>" + row.day + "</td>" +
          "<td>" + row.queyrasCameras + "</td>" +
          "<td>" + row.queyrasWolves + "</td>" +
          "<td>" + row.ecrinsCameras + "</td>" +
          "<td>" + row.ecrinsWolves + "</td>" +
        "</tr>"
      ).join("");
    }

    const resultCard = $("wolf-result-card");
    if (results.length) {
      const latest = results[results.length - 1];
      resultCard.hidden = false;
      $("wolf-result-title").textContent = "Observations du jour " + latest.day;
      $("wolf-result-queyras").textContent = latest.queyrasWolves;
      $("wolf-result-ecrins").textContent = latest.ecrinsWolves;
    } else {
      resultCard.hidden = true;
    }

    if (played < 3) {
      const last = game.allocations[played - 1];
      if (last) {
        queyrasInput.value = last.queyrasCameras;
        ecrinsInput.value = last.ecrinsCameras;
      }
    }
    updateAllocationStatus();
  }

  function updateAllocationStatus() {
    const q = Number(queyrasInput.value);
    const e = Number(ecrinsInput.value);
    const valid = Number.isInteger(q) && Number.isInteger(e) && q >= 0 && e >= 0 &&
      q <= 10 && e <= 10 && q + e === 10;
    $("wolf-total").textContent = "Total : " + ((Number.isFinite(q) ? q : 0) + (Number.isFinite(e) ? e : 0)) + " / 10 caméras";
    $("wolf-validation").textContent = valid ? "Vous pouvez lancer le tirage." : "Répartissez exactement 10 caméras.";
    $("wolf-draw").disabled = !valid || game.allocations.length >= 3;
  }

  function switchToken(token) {
    const normalized = WolfGame.normalizeToken(token);
    if (!normalized) return;
    tokenInput.value = normalized;
    sessionStorage.setItem("atelier-loups-last-token", normalized);
    game = WolfGame.loadGame(normalized);
    render();
  }

  function downloadJson() {
    const payload = {
      ...game,
      note: "Les résultats sont recalculables à partir du token et des allocations."
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "atelier-loups-" + game.token.toLowerCase() + ".json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  tokenInput.addEventListener("change", () => switchToken(tokenInput.value));
  $("wolf-new-token").addEventListener("click", () => switchToken(WolfGame.createToken()));

  [queyrasInput, ecrinsInput].forEach(input => input.addEventListener("input", updateAllocationStatus));

  document.querySelectorAll(".wolf-step").forEach(button => {
    button.addEventListener("click", () => {
      const target = $(button.dataset.target);
      const next = Math.max(0, Math.min(10, Number(target.value) + Number(button.dataset.delta)));
      target.value = next;
      // Ajuste l'autre zone pour conserver automatiquement un total de 10.
      const other = target === queyrasInput ? ecrinsInput : queyrasInput;
      other.value = 10 - next;
      updateAllocationStatus();
    });
  });

  const drawModal = $("draw-modal");
  const wolfApp = $("wolf-app");
  const drawButton = $("wolf-draw");
  const confirmDrawButton = $("confirm-draw");
  const cancelDrawButton = $("cancel-draw");
  const drawModalBackdrop = drawModal.querySelector(".draw-modal__backdrop");

  function closeDrawModal() {
    drawModal.hidden = true;
    wolfApp.inert = false;
    drawButton.focus();
  }

  drawButton.addEventListener("click", () => {
    const q = Number(queyrasInput.value);
    const e = Number(ecrinsInput.value);

    $("draw-modal-allocation").textContent =
      `Queyras : ${q} piège${q > 1 ? "s" : ""} · ` +
      `Écrins : ${e} piège${e > 1 ? "s" : ""}`;

    drawModal.hidden = false;
    wolfApp.inert = true;
    cancelDrawButton.focus();
  });

  cancelDrawButton.addEventListener("click", closeDrawModal);
  drawModalBackdrop.addEventListener("click", closeDrawModal);

  drawModal.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeDrawModal();
      return;
    }

    if (event.key !== "Tab") return;

    if (event.shiftKey && document.activeElement === cancelDrawButton) {
      event.preventDefault();
      confirmDrawButton.focus();
    } else if (!event.shiftKey && document.activeElement === confirmDrawButton) {
      event.preventDefault();
      cancelDrawButton.focus();
    } else if (!drawModal.contains(document.activeElement)) {
      event.preventDefault();
      cancelDrawButton.focus();
    }
  });

  confirmDrawButton.addEventListener("click", () => {
    drawModal.hidden = true;
    wolfApp.inert = false;

    const q = Number(queyrasInput.value);
    const e = Number(ecrinsInput.value);

    try {
      const outcome = WolfGame.addDay(game, q, e);
      game = outcome.game;
      render();
      $("wolf-result-card").scrollIntoView({ behavior: "smooth", block: "nearest" });
      const focusTarget = drawButton.disabled ? $("wolf-result-title") : drawButton;
      focusTarget.focus();
    } catch (error) {
      $("wolf-validation").textContent = error.message;
      drawButton.focus();
    }
  });

  $("wolf-export").addEventListener("click", downloadJson);

  $("wolf-import-file").addEventListener("change", async event => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    try {
      const imported = JSON.parse(await file.text());
      const importedToken = WolfGame.normalizeToken(imported.token);
      const validated = WolfGame.validateGame(imported, importedToken);
      if (!confirm("Importer la partie " + importedToken + " ? Elle sera chargée dans ce navigateur.")) return;
      game = validated;
      WolfGame.saveGame(game);
      tokenInput.value = game.token;
      render();
    } catch (error) {
      alert("Import impossible : " + error.message);
    } finally {
      event.target.value = "";
    }
  });

  $("wolf-reset").addEventListener("click", () => {
    if (!confirm("Effacer l'historique de cette partie sur ce navigateur ?")) return;
    localStorage.removeItem("atelier-loups-v1:" + game.token);
    game = WolfGame.emptyGame(game.token);
    render();
  });

  // Démarrage : reprend le token mémorisé ou en crée un nouveau.
  const rememberedToken = sessionStorage.getItem("atelier-loups-last-token");
  const initialToken = rememberedToken || WolfGame.createToken();
  switchToken(initialToken);
  sessionStorage.setItem("atelier-loups-last-token", initialToken);
})();
