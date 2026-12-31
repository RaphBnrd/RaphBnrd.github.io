(() => {
  const WORDS = `horloge à coucou:Kuckucksuhr,épouvantail:Vogelscheuche,montgolfière:Heißluftballon,sablier:Sanduhr,boussole:Kompass,phare:Leuchtturm,toile d'araignée:Spinnennetz,pince à linge:Wäscheklammer,tire-bouchon:Korkenzieher,arrosoir:Gießkanne,hamac:Hängematte,trampoline:Trampolin,scaphandre:Taucheranzug,sous-marin:U-Boot,moulin à vent:Windmühle,cerf-volant:Drachen,boule de neige:Schneekugel,labyrinthe:Labyrinth,volcan:Vulkan,iceberg:Eisberg,tornade:Tornado,arc-en-ciel:Regenbogen,étoile filante:Sternschnuppe,ornithorynque:Schnabeltier,hippocampe:Seepferdchen,hérisson:Igel,chauve-souris:Fledermaus,paon:Pfau,méduse:Qualle,caméléon:Chamäleon,kangourou:Känguru,pieuvre:Krake,licorne:Einhorn,sirène:Meerjungfrau,vampire:Vampir,momie:Mumie,chevalier:Ritter,astronaute:Astronaut,plombier:Klempner,jongleur:Jongleur,funambule:Seiltänzer,magicien:Zauberer,détective:Detektiv,pompier:Feuerwehrmann,somnambule:Schlafwandler,embouteillage:Stau,déménagement:Umzug,anniversaire:Geburtstag,mariage:Hochzeit,pique-nique:Picknick,insomnie:Schlaflosigkeit,vertige:Schwindel,canicule:Hitzewelle,grève:Streik,gravité:Schwerkraft,ombre:Schatten,écho:Echo,rêve:Traum,silence:Stille,escalator:Rolltreppe,ascenseur:Aufzug,aspirateur:Staubsauger,grille-pain:Toaster,brosse à dents:Zahnbürste,fer à repasser:Bügeleisen,machine à coudre:Nähmaschine,télescope:Teleskop,microscope:Mikroskop,stéthoscope:Stethoskop,accordéon:Akkordeon,cornemuse:Dudelsack,harpe:Harfe,métronome:Metronom,girouette:Wetterfahne,catapulte:Katapult,guillotine:Guillotine,pyramide:Pyramide,aqueduc:Aquädukt,grande roue:Riesenrad,montagnes russes:Achterbahn`
    .split(",").map((w) => { const [fr, de] = w.split(":"); return { fr, de }; });
  const $ = (id) => document.getElementById(id);
  const shuffle = (a) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let words, langs, rounds, current, run = 0;
  speechSynthesis.getVoices();

  function say(text, lang) {
    if (!$("p-audio").checked) return Promise.resolve();
    return new Promise((done) => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang === "de" ? "de-DE" : "fr-FR";
      // const voice = speechSynthesis.getVoices().find((v) => v.lang.startsWith(lang));
      const voices = speechSynthesis.getVoices().filter((v) => v.lang.startsWith(lang));
      const voice = voices.find((v) => v.localService) || voices[0];
      // if (voice) u.voice = voice;
      if (voice && !/Android/i.test(navigator.userAgent)) u.voice = voice;
      u.rate = 1.1;
      u.onend = u.onerror = done;
      setTimeout(done, 5000); // certains navigateurs n'envoient pas "end"
      speechSynthesis.speak(u);
    });
  }

  async function draw() {
    const id = ++run;
    $("p-status").textContent = "Préparez-vous…";
    $("p-num").textContent = "⏳";
    $("p-word").textContent = "";
    await sleep(300);
    for (const lang of langs) {
      if (id !== run) return;
      await say(lang === "de" ? "Achtung, los geht’s!" : "Attention, c’est parti !", lang);
    }
    await sleep(1000);

    // un passage par langue en mode blocs, sinon un seul avec toutes les langues
    const passes = $("p-order").value === "blocs" ? langs.map((l) => [l]) : [langs];
    const order = shuffle([...words.keys()]);
    for (const pass of passes) {
      for (const [step, i] of order.entries()) {
        if (id !== run) return;
        const available = pass.filter((l) => words[i][l]);
        const spoken = available.length ? available : ["fr"]; // traduction manquante
        $("p-num").textContent = i + 1;
        $("p-status").textContent = `Dessinez ! ${step + 1} / ${words.length}`;
        $("p-word").textContent = $("p-text").checked ? spoken.map((l) => words[i][l]).join("\n") : "";
        const started = Date.now();
        for (const lang of spoken) {
          await say(`${i + 1}. ${words[i][lang]}`, lang);
          if (id !== run) return;
        }
        await sleep(Math.max(300, $("p-time").value * 1000 - (Date.now() - started)));
      }
    }
    if (id !== run) return;
    $("p-word").textContent = "";
    $("p-status").textContent = "Stop, posez les crayons !";
    $("p-num").textContent = "✋";
    $("p-next").textContent = "Lancer les manches";
    $("p-next").hidden = false;
    say("Stop !", langs[0]);
  }

  async function announce() {
    speechSynthesis.cancel();
    for (const lang of langs) await say(String(current + 1), lang);
  }

  function next() {
    current = rounds.pop();
    $("p-num").textContent = current + 1;
    $("p-status").textContent = `Manche ${words.length - rounds.length} / ${words.length}`;
    $("p-word").textContent = "";
    $("p-show").hidden = false;
    $("p-next").textContent = "Numéro suivant";
    $("p-next").hidden = !rounds.length;
    announce();
  }

  $("p-time").oninput = (e) => ($("p-timeval").textContent = e.target.value);

  // Une ligne par mot : "mot" ou "mot = Wort" pour imposer la traduction
  async function addTranslation(w) {
    const key = "quota-" + new Date().toDateString();
    const used = Number(localStorage.getItem(key) || 0) + w.fr.length;
    localStorage.setItem(key, used);
    console.log(`Traduction : ${used} caractères envoyés aujourd’hui`);
    try {
      const r = await fetch(`https://api.mymemory.translated.net/get?langpair=fr|de&q=${encodeURIComponent(w.fr)}`);
      const data = await r.json();
      if (Number(data.responseStatus) === 200) w.de = data.responseData.translatedText;
    } catch {} // sans traduction, le mot est dit en français seulement
  }

  $("p-start").onclick = async () => {
    // langs = [...document.querySelectorAll("#picto input:checked")].map((c) => c.value);
    langs = [...document.querySelectorAll('#picto input[value="fr"]:checked, #picto input[value="de"]:checked')].map((c) => c.value);
    if (!langs.length) return alert("Choisissez au moins une langue.");
    speechSynthesis.speak(new SpeechSynthesisUtterance("")); // débloque la voix sur mobile
    const liste = await chargerListe();
    const bank = liste ? liste.map((fr) => ({ fr, de: "" })) : WORDS;
    const own = $("p-own").value.split("\n").map((line) => {
      const [fr, de = ""] = line.split("=").map((x) => x.trim());
      return { fr, de };
    }).filter((w) => w.fr);
    // if (own.length >= 20) words = shuffle(own).slice(0, 20);
    // else words = shuffle([...own, ...shuffle([...bank]).slice(0, 20 - own.length)]);
    const count = Math.min(60, Math.max(5, Number($("p-count").value) || 20));
    words = own.length >= count
      ? shuffle(own).slice(0, count)
      : shuffle([...own, ...shuffle([...bank]).slice(0, count - own.length)]);
    if (langs.includes("de")) {
      $("p-start").disabled = true;
      await Promise.all(words.filter((w) => !w.de).map(addTranslation));
      $("p-start").disabled = false;
    }
    rounds = shuffle([...words.keys()]);
    current = null;
    speechSynthesis.cancel();
    $("p-setup").hidden = true;
    $("p-game").hidden = false;
    $("p-show").hidden = $("p-next").hidden = true;
    $("p-word").textContent = "";
    draw();
  };

  $("p-num").onclick = () => current !== null && announce();
  $("p-next").onclick = next;
  $("p-show").onclick = () => ($("p-word").textContent = langs.map((l) => words[current][l]).filter(Boolean).join("\n"));
  $("p-quit").onclick = () => {
    run++;
    speechSynthesis.cancel();
    $("p-game").hidden = true;
    $("p-setup").hidden = false;
  };
})();
