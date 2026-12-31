// Renvoie les mots de la liste choisie, ou null pour la banque intégrée
window.chargerListe = async () => {
  const select = document.getElementById("liste");
  if (!select.value) return null;
  try {
    const r = await fetch(`${select.dataset.base}liste_${select.value}.txt`);
    if (!r.ok) return null;
    const bytes = await r.arrayBuffer();
    let text;
    try { text = new TextDecoder("utf-8", { fatal: true }).decode(bytes); }
    catch { text = new TextDecoder("windows-1252").decode(bytes); }
    const words = [...new Set(text.split(/\r?\n/).map((w) => w.trim()).filter(Boolean))];
    return words.length ? words : null;
  } catch {
    return null;
  }
};
