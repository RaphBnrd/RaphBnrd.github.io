(() => {
  const BANK = "Napoléon,Cléopâtre,Albert Einstein,Marie Curie,Léonard de Vinci,Jeanne d’Arc,Mozart,Frida Kahlo,Charlie Chaplin,Marilyn Monroe,Zinédine Zidane,Usain Bolt,Beyoncé,Michael Jackson,Stromae,Sherlock Holmes,Dracula,Harry Potter,Dark Vador,Astérix,Obélix,Tintin,Cendrillon,Pinocchio,James Bond,Mary Poppins,Robin des Bois,Zorro,Frankenstein,Le Petit Prince,La Joconde,La tour de Pise,La statue de la Liberté,Le Titanic,Le Père Noël,Yéti,Kangourou,Pingouin,Paresseux,Moustique,Tronçonneuse,Parachute,Aspirateur,Boomerang,Cactus,Sablier,Apiculteur,Dentiste,Chef d’orchestre,Funambule,Karaoké,Embouteillage,Déménagement,Coup de soleil,Gueule de bois,Saut à l’élastique,Château de sable,Chasse au trésor".split(",");
  const ROUNDS = ["Manche 1 : décrivez librement", "Manche 2 : un seul mot", "Manche 3 : mimez"];
  const $ = (id) => document.getElementById(id);
  const shuffle = (a) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  let words, pile, scores, team, round, left, end, timer;

  function render(message) {
    const running = !!timer, over = round > 2;
    // $("t-info").textContent = over ? "Partie terminée" : `${ROUNDS[round]} · Équipe ${team + 1} · ${pile.length} mots · ${Math.ceil(left)} s`;
    const fort = (t) => `<strong style="color: var(--global-theme-color)">${t}</strong>`;
    $("t-info").innerHTML = over
      ? "Partie terminée"
      : `${ROUNDS[round].replace(/Manche \d/, fort)} · ${fort(`Équipe ${team + 1}`)} · ${pile.length} mots · ${Math.ceil(left)} s`;
    $("t-word").textContent = running ? pile[0] : message;
    $("t-go").hidden = running || over;
    $("t-found").hidden = $("t-skip").hidden = !running;
    $("t-score").textContent = scores.map((s, i) => `Équipe ${i + 1} : ${s}`).join(" | ");
  }
  const stop = () => { clearInterval(timer); timer = null; };
  const turn = () => Number($("t-time").value) || 30;

  function tick() {
    left = Math.max(0, (end - Date.now()) / 1000);
    if (left > 0) return render();
    stop();
    navigator.vibrate?.(500);
    shuffle(pile);
    team = (team + 1) % scores.length;
    left = turn();
    render("Temps écoulé ! Passez à l’équipe suivante.");
  }

  $("t-start").onclick = async () => {
    const bank = (await chargerListe()) || BANK;
    const own = $("t-own").value.split("\n").map((w) => w.trim()).filter(Boolean);
    const n = Math.max(1, Number($("t-n").value) || 30);
    if (own.length < n) words = shuffle([...own, ...shuffle([...bank]).slice(0, n - own.length)]);
    else words = shuffle(own).slice(0, n);
    pile = [...words];
    scores = Array(Math.min(8, Math.max(2, Number($("t-teams").value) || 2))).fill(0);
    team = round = 0;
    left = turn();
    $("t-setup").hidden = true;
    $("t-play").hidden = false;
    render("Prêts ?");
  };
  $("t-go").onclick = () => {
    end = Date.now() + left * 1000;
    timer = setInterval(tick, 200);
    render();
  };
  $("t-found").onclick = () => {
    pile.shift();
    scores[team]++;
    if (pile.length) return render();
    left = Math.max(1, (end - Date.now()) / 1000); // l’équipe garde son temps restant
    stop();
    round++;
    pile = shuffle([...words]);
    render(round > 2 ? "Bravo à tous !" : "Manche finie ! La même équipe continue.");
  };
  $("t-skip").onclick = () => { pile.push(pile.shift()); render(); };
  $("t-quit").onclick = () => {
    stop();
    $("t-setup").hidden = false;
    $("t-play").hidden = true;
  };
})();
