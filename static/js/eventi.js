$('#bBin').onclick = () => $('#fBin').click();
$('#bXdf').onclick = () => $('#fXdf').click();
async function apriFile(f) {
  try {
    if (/\.(xdf|xml)$/i.test(f.name)) caricaXDF(await f.text(), f.name);
    else {
      bin = new Uint8Array(await f.arrayBuffer());
      binNome = f.name;
      orig = bin.slice();
      mod.clear();
      undo = [];
      aggiorna();
      mostra();
    }
  } catch (er) {
    alert('Impossibile aprire ' + f.name + ': ' + er.message);
  }
}
['#fBin', '#fXdf'].forEach(
  (q) =>
    ($(q).onchange = (e) => {
      [...e.target.files].forEach(apriFile);
      e.target.value = '';
    }),
);
addEventListener('dragover', (e) => e.preventDefault());
addEventListener('drop', (e) => {
  e.preventDefault();
  [...e.dataTransfer.files].forEach(apriFile);
});
function caricaXDF(testo, nome) {
  try {
    tabelle = leggiXDF(testo);
    xdfTesto = testo;
    xdfNome = nome;
    cur = tabelle[0] || null;
    mod.clear();
    sel = null;
    aggiorna();
    mostra();
  } catch (er) {
    alert(er.message);
  }
}
$('#elenco').onclick = (e) => {
  const li = e.target.closest('li');
  if (!li) return;
  cur = tabelle[+li.dataset.i];
  sel = null;
  aggiorna();
  mostra();
};
$('#cerca').oninput = aggiorna;
document.querySelector('.sched').onclick = (e) => {
  if (e.target.dataset.t) {
    scheda = e.target.dataset.t;
    mostra();
  }
};
$('#vista').onchange = (e) => {
  const i = e.target;
  if (i.dataset.r == null) return;
  const q = equazione(cur.z.eq, cur.z.size, cur.z.fl & 1),
    v = parseFloat(String(i.value).replace(',', '.'));
  if (isNaN(v) || !q.inv) {
    mostra();
    return;
  }
  salva();
  setVal(cur, q, +i.dataset.r, +i.dataset.c, v);
  aggiorna();
  mostra();
};
$('#bEsp').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([bin]));
  a.download = 'nisshoku_' + binNome;
  a.click();
  URL.revokeObjectURL(a.href);
};
