(() => {
  const $ = (id) => document.getElementById(id);
  const MAX_MS = 10000;
  let ctx, source, recorder;
  const takes = { A: null, B: null }; // enregistrements, à l'endroit
  let live = null; // joueur en cours d'enregistrement

  const audio = () => {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
    return ctx;
  };

  // Coupe les silences au début et à la fin
  function trim(buf) {
    const d = buf.getChannelData(0);
    let peak = 0;
    for (const v of d) peak = Math.max(peak, Math.abs(v));
    let start = 0, end = d.length - 1;
    while (start < end && Math.abs(d[start]) < peak * 0.04) start++;
    while (end > start && Math.abs(d[end]) < peak * 0.04) end--;
    const pad = Math.round(buf.sampleRate * 0.1);
    const cut = d.slice(Math.max(0, start - pad), Math.min(d.length, end + pad));
    const out = audio().createBuffer(1, cut.length, buf.sampleRate);
    out.getChannelData(0).set(cut);
    return out;
  }

  function reverse(buf) {
    const out = audio().createBuffer(1, buf.length, buf.sampleRate);
    out.getChannelData(0).set(buf.getChannelData(0).slice().reverse());
    return out;
  }

  function play(buf) {
    if (source) source.stop();
    source = audio().createBufferSource();
    source.buffer = buf;
    source.connect(ctx.destination);
    source.start();
  }

  const say = (text) => ($("rev-msg").textContent = text);

  function render() {
    for (const p of ["A", "B"]) {
      const rec = $("rec" + p);
      const [icon, label] = live === p ? ["⏹️", " Stop"] : takes[p] ? ["▶️", " Écouter"] : ["🎙️", " Enregistrer"];
      rec.innerHTML = `<span>${icon}</span>${label}`;
      rec.classList.toggle("live", live === p);
      rec.disabled = (live && live !== p) || (p === "B" && !takes.A);
      $("redo" + p).hidden = !takes[p] || !!live;
      $("rev" + p).disabled = !takes[p] || !!live;
    }
  }

  async function record(p) {
    if (source) source.stop();
    audio();
    live = p;
    render();
    $("rec" + p).disabled = true; // le temps d'ouvrir le micro
    let stream;
    const fail = (text) => {
      if (stream) stream.getTracks().forEach((t) => t.stop());
      recorder = null;
      live = null;
      say(text);
      render();
    };
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks = [];
      recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => chunks.push(e.data);
      const timer = setTimeout(() => recorder && recorder.stop(), MAX_MS);
      recorder.onstop = async () => {
        clearTimeout(timer);
        try {
          takes[p] = trim(await audio().decodeAudioData(await new Blob(chunks).arrayBuffer()));
          fail(""); // libère le micro et rafraîchit
        } catch {
          fail("Enregistrement illisible, réessayez.");
        }
      };
      recorder.start();
      say("");
      $("rec" + p).disabled = false;
    } catch {
      fail("Micro indisponible. Autorisez-le dans le navigateur.");
    }
  }

  for (const p of ["A", "B"]) {
    $("rec" + p).onclick = () => {
      if (live) recorder.stop();
      else if (takes[p]) play(takes[p]);
      else record(p);
    };
    $("rev" + p).onclick = () => play(reverse(takes[p]));
    $("redo" + p).onclick = () => {
      takes[p] = null;
      if (p === "A") takes.B = null; // nouvelle phrase : l'imitation ne vaut plus
      record(p);
    };
  }

  render();
  if (!navigator.mediaDevices || !window.MediaRecorder) {
    $("recA").disabled = true;
    say("Ce jeu nécessite un navigateur récent et une connexion HTTPS.");
  }
})();
