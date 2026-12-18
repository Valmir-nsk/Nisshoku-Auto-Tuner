function daOrig(a, sz, fl) {
  const b = bin;
  bin = orig;
  const v = rd(a, sz, fl);
  bin = b;
  return v;
}
function modifiche() {
  const out = [];
  if (!bin || !orig) return out;
  for (const t of tabelle) {
    const f = equazione(t.z.eq).f,
      xs = valoriAsse(t.x, t.cols),
      ys = valoriAsse(t.y, t.rows);
    for (let r = 0; r < t.rows; r++)
      for (let c = 0; c < t.cols; c++) {
        const a = t.z.addr + r * t.z.rs + c * t.z.cs,
          p = daOrig(a, t.z.size, t.z.fl),
          d = rd(a, t.z.size, t.z.fl);
        if (p !== d && !(isNaN(p) && isNaN(d)))
          out.push({
            mappa: t.titolo,
            riga: r + 1,
            colonna: c + 1,
            y: ys[r],
            x: xs[c],
            prima: f(p),
            dopo: f(d),
          });
      }
  }
  return out;
}
$('#bRep').onclick = () => {
  const m = (ultimoReport = modifiche()),
    per = {};
  m.forEach((x) => (per[x.mappa] = (per[x.mappa] || 0) + 1));
  $('#repTesto').innerHTML =
    `<p><b>${m.length}</b> celle modificate in <b>${Object.keys(per).length}</b> mappe. File: ${esc(binNome)}.</p><ul>` +
    Object.entries(per)
      .map(([k, v]) => `<li><span>${esc(k)}</span><b>${v} celle</b></li>`)
      .join('') +
    '</ul><p class="nota">Il report si scarica come pagina web: aprila con doppio clic e premi «Stampa o salva PDF» (destinazione «Salva come PDF»).</p>';
  $('#rep').showModal();
};
$('#repChiudi').onclick = () => $('#rep').close();
$('#repCsv').onclick = () => {
  const n = (v) => fmt(v).replace('.', ','),
    t = (v) => (/^[=+\-@]/.test(String(v)) && isNaN(v) ? "'" + v : v);
  const righe = [
    ['Mappa', 'Riga', 'Colonna', 'Asse Y', 'Asse X', 'Prima', 'Dopo', 'Variazione'],
  ].concat(
    ultimoReport.map((x) => [
      t(x.mappa),
      x.riga,
      x.colonna,
      n(x.y),
      n(x.x),
      n(x.prima),
      n(x.dopo),
      n(x.dopo - x.prima),
    ]),
  );
  const csv =
    '\ufeff' +
    righe
      .map((r) => r.map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(';'))
      .join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = 'report_' + binNome.replace(/\.[^.]*$/, '') + '.csv';
  a.click();
  URL.revokeObjectURL(a.href);
};
function diversa(t) {
  for (let r = 0; r < t.rows; r++)
    for (let c = 0; c < t.cols; c++) {
      const a = t.z.addr + r * t.z.rs + c * t.z.cs,
        x = rd(a, t.z.size, t.z.fl),
        y = daOrig(a, t.z.size, t.z.fl);
      if (x !== y && !(isNaN(x) && isNaN(y))) return true;
    }
  return false;
}
function reportHtml(m) {
  const per = new Map(),
    sg = (v) => (v > 0 ? '+' : '') + fmt(v),
    pl = (k, a, b) => (k === 1 ? a : b);
  m.forEach((x) => {
    if (!per.has(x.mappa)) per.set(x.mappa, []);
    per.get(x.mappa).push(x);
  });
  const mappe = [...per.keys()];
  return `<h1>Report modifiche</h1>
<table class="meta"><tr><td>File BIN</td><td>${esc(binNome)} (${bin.length} byte)</td></tr><tr><td>Definizione XDF</td><td>${esc(xdfNome)}</td></tr><tr><td>Data</td><td>${new Date().toLocaleString('it-IT')}</td></tr><tr><td>Totale</td><td>${m.length} ${pl(m.length, 'cella modificata', 'celle modificate')} in ${mappe.length} ${pl(mappe.length, 'mappa', 'mappe')}</td></tr></table>
<h2>Riepilogo</h2><table><thead><tr><th>Mappa</th><th>Indirizzo</th><th>Celle modificate</th></tr></thead><tbody>${mappe
    .map((k) => {
      const t = tabelle.find((x) => x.titolo === k);
      return `<tr><td>${esc(k)}</td><td>0x${t.z.addr.toString(16).toUpperCase()}</td><td>${per.get(k).length}</td></tr>`;
    })
    .join('')}</tbody></table>
${mappe
  .map(
    (k) =>
      `<h2>${esc(k)}</h2><table><thead><tr><th>Riga</th><th>Colonna</th><th>Asse Y</th><th>Asse X</th><th>Prima</th><th>Dopo</th><th>Variazione</th></tr></thead><tbody>${per
        .get(k)
        .map(
          (x) =>
            `<tr><td>${x.riga}</td><td>${x.colonna}</td><td>${fmt(x.y)}</td><td>${fmt(x.x)}</td><td>${fmt(x.prima)}</td><td>${fmt(x.dopo)}</td><td>${sg(x.dopo - x.prima)}</td></tr>`,
        )
        .join('')}</tbody></table>`,
  )
  .join('')}`;
}
const RCSS = `body{font:13px/1.45 Tahoma,Verdana,sans-serif;color:#0a1a4a;max-width:820px;margin:24px auto;padding:0 20px}h1{font-size:22px;color:#0b2a7a;border-bottom:3px solid #ffc61a;padding-bottom:6px}h2{font-size:15px;color:#0b2a7a;margin:22px 0 6px;break-after:avoid}table{width:100%;border-collapse:collapse;font-size:12px}th,td{border:1px solid #9aa6c4;padding:4px 8px;text-align:left}th{background:#e4e9f5;-webkit-print-color-adjust:exact;print-color-adjust:exact}.meta td:first-child{width:26%;font-weight:bold}tr{break-inside:avoid}thead{display:table-header-group}button{font:inherit;font-weight:bold;padding:6px 16px;background:#ffc61a;border:2px solid #0a1a4a;cursor:pointer}.testa{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}.logo{display:flex;align-items:center;gap:10px;font-size:19px;font-weight:bold;color:#0b2a7a}.logo svg{width:36px;height:36px}@media print{button{display:none}body{margin:0}@page{size:A4;margin:16mm}}`;
const docReport = (m) =>
  `<!doctype html><html lang="it"><head><meta charset="utf-8"><title>Report modifiche - ${esc(binNome)}</title><style>${RCSS}</style></head><body><div class="testa"><div class="logo"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="#ffc61a"/><circle cx="23" cy="18" r="14" fill="#0b2a7a"/></svg>Nisshoku Auto Tuner</div><button onclick="print()">Stampa o salva PDF</button></div>${reportHtml(m)}</body></html>`;
$('#repHtml').onclick = () => {
  if (!ultimoReport.length) return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([docReport(ultimoReport)], { type: 'text/html' }));
  a.download = 'report_' + binNome.replace(/\.[^.]*$/, '') + '.html';
  a.click();
  URL.revokeObjectURL(a.href);
};
