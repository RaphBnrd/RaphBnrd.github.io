(() => {
  let CARDS = "Froid|Chaud,Inutile|Indispensable,Sous-coté|Surcoté,Mauvais film|Chef-d’œuvre,Ringard|À la mode,Facile à cuisiner|Impossible à cuisiner,Personne ne le fait|Tout le monde le fait,Effrayant|Adorable,Mauvaise odeur|Bonne odeur,Enfantin|Adulte,Bon marché|Luxueux,Légal mais immoral|Illégal mais moral,Pire super-pouvoir|Meilleur super-pouvoir,Sport|Pas un sport,Ennuyeux|Passionnant,Red flag|Green flag,Petit plaisir|Grand bonheur,Oubliable|Inoubliable".split(",");
  const $ = (id) => document.getElementById(id);
  let target, shown, done, total = 0, rounds = 0, deck = [];
  const dial = $("w-dial");
  let guess = 50;
  const point = (v, r) => [150 - r * Math.cos((v / 100) * Math.PI), 150 - r * Math.sin((v / 100) * Math.PI)].join(" ");
  const sector = (a, b, fill) => {
    a = Math.max(0, a);
    b = Math.min(100, b);
    return b > a ? `<path d="M150 150 L${point(a, 140)} A140 140 0 0 1 ${point(b, 140)} Z" style="fill:${fill}"/>` : "";
  };
  function paint() {
    const theme = "var(--global-theme-color)";
    let svg = sector(0, 100, `color-mix(in srgb, ${theme} 14%, var(--global-bg-color))`);
    if (shown) {
      for (const [from, to, color] of [[-16, -10, "#bde0fe"], [-10, -4, "#ffd6a5"], [-4, 4, "#ff9aa2"], [4, 10, "#ffd6a5"], [10, 16, "#bde0fe"]])
        svg += sector(target + from, target + to, color);
    }
    for (const r of [60, 87, 114, 140]) // les gradins
      svg += `<path d="M${point(0, r)} A${r} ${r} 0 0 1 ${point(100, r)}" style="fill:none;stroke:${theme};opacity:.3"/>`;
    svg += `<g transform="rotate(${guess * 1.8 - 90} 150 150)" style="fill:var(--global-text-color)"><path d="M145 150 L150 18 L155 150 Z"/></g>`;
    svg += `<circle cx="150" cy="150" r="17" style="fill:${theme};stroke:var(--global-bg-color);stroke-width:4"/>`;
    dial.innerHTML = svg;
    dial.setAttribute("aria-valuenow", Math.round(guess));
  }
  function aim(e) {
    if (done) return;
    const box = dial.getBoundingClientRect();
    const scale = box.width / 300;
    const x = (e.clientX - box.left) / scale - 150;
    const y = 150 - (e.clientY - box.top) / scale;
    const angle = Math.atan2(Math.max(0, y), x);
    guess = (1 - angle / Math.PI) * 100;
    paint();
  }
  dial.onpointerdown = (e) => { dial.setPointerCapture(e.pointerId); aim(e); };
  dial.onpointermove = (e) => dial.hasPointerCapture(e.pointerId) && aim(e);
  dial.onkeydown = (e) => {
    const step = { ArrowLeft: -2, ArrowRight: 2 }[e.key];
    if (!step || done) return;
    e.preventDefault();
    guess = Math.min(100, Math.max(0, guess + step));
    paint();
  };

  // function next() {
  function next(card) {
    if (!deck.length) deck = [...CARDS].sort(() => Math.random() - 0.5);
    // $("w-card").textContent = deck.pop().replace("|", " ↔ ");
    $("w-card").textContent = typeof card === "string" ? card : deck.pop().replace("|", " ↔ ");
    target = 5 + Math.floor(Math.random() * 91);
    shown = done = false;
    guess = 50;
    $("w-msg").textContent = "";
    paint();
  }
  $("w-peek").onclick = () => { shown = !shown; paint(); };
  $("w-ok").onclick = () => {
    if (done) return;
    done = shown = true;
    const gap = Math.abs(guess - target);
    const points = gap <= 4 ? 4 : gap <= 10 ? 3 : gap <= 16 ? 2 : 0;
    total += points;
    $("w-msg").textContent = `+${points} points. Total : ${total} en ${++rounds} manche(s).`;
    paint();
  };
  $("w-next").onclick = next;
  // next();
  fetch($("w-dial").dataset.cartes)
    .then((r) => (r.ok ? r.text() : ""))
    .then((text) => {
      const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.includes("|"));
      if (lines.length) CARDS = lines;
    })
    .catch(() => {})
    .finally(() => next());
  $("w-own").onclick = () => {
    const left = $("w-left").value.trim(), right = $("w-right").value.trim();
    if (left && right) next(`${left} ↔ ${right}`);
  };
})();
