function setVal(t, q, r, c, v) {
  const sz = t.z.size,
    sg = t.z.fl & 1,
    min = sg ? -(2 ** (sz - 1)) : 0,
    max = sg ? 2 ** (sz - 1) - 1 : 2 ** sz - 1,
    raw = Math.max(min, Math.min(max, Math.round(q.inv(v))));
  wr(t.z.addr + r * t.z.rs + c * t.z.cs, sz, t.z.fl, raw);
  diversa(t) ? mod.add(t.titolo) : mod.delete(t.titolo);
}
function salva() {
  undo.push([bin.slice(), new Set(mod)]);
  if (undo.length > 40) undo.shift();
}
function applica(segno) {
  const passo = parseFloat($('#passo').value.replace(',', '.')),
    pct = $('#modo').value === 'pct',
    t = cur,
    q = t && equazione(t.z.eq, t.z.size, t.z.fl & 1);
  if (!bin || !t || isNaN(passo) || !q.inv) return;
  salva();
  const [r1, c1, r2, c2] = sel ? [sel.r1, sel.c1, sel.r2, sel.c2] : [0, 0, t.rows - 1, t.cols - 1];
  let cambiate = 0,
    uguali = 0;
  for (let r = r1; r <= r2; r++)
    for (let c = c1; c <= c2; c++) {
      const a = t.z.addr + r * t.z.rs + c * t.z.cs,
        p = rd(a, t.z.size, t.z.fl),
        v = q.f(p);
      if (isNaN(v)) continue;
      setVal(t, q, r, c, pct ? v * (1 + (segno * passo) / 100) : v + segno * passo);
      rd(a, t.z.size, t.z.fl) !== p ? cambiate++ : uguali++;
    }
  if (!cambiate) undo.pop();
  aggiorna();
  mostra();
  $('#selInfo').textContent =
    cambiate +
    (cambiate === 1 ? ' cella cambiata' : ' celle cambiate') +
    (uguali
      ? `, ${uguali} invariate: il passo è più piccolo di un’unità della centralina (${t.z.size} bit).`
      : '.');
}
function marca() {
  document
    .querySelectorAll('td input')
    .forEach((i) =>
      i.classList.toggle(
        'sel',
        !!sel &&
          +i.dataset.r >= sel.r1 &&
          +i.dataset.r <= sel.r2 &&
          +i.dataset.c >= sel.c1 &&
          +i.dataset.c <= sel.c2,
      ),
    );
  $('#selInfo').textContent = sel
    ? `Selezione: righe ${sel.r1 + 1}-${sel.r2 + 1}, colonne ${sel.c1 + 1}-${sel.c2 + 1}.`
    : 'Nessuna selezione: + e − agiscono su tutta la mappa.';
}
const box = (a, b) => ({
  r1: Math.min(a[0], b[0]),
  c1: Math.min(a[1], b[1]),
  r2: Math.max(a[0], b[0]),
  c2: Math.max(a[1], b[1]),
});
$('#vista').addEventListener('mousedown', (e) => {
  const t = e.target,
    d = t.dataset;
  if (d.r != null) {
    const p = [+d.r, +d.c];
    sel =
      e.shiftKey && sel
        ? {
            r1: Math.min(sel.r1, p[0]),
            c1: Math.min(sel.c1, p[1]),
            r2: Math.max(sel.r2, p[0]),
            c2: Math.max(sel.c2, p[1]),
          }
        : box(p, p);
    drag = p;
  } else if (d.hr != null) sel = { r1: +d.hr, c1: 0, r2: +d.hr, c2: cur.cols - 1 };
  else if (d.hc != null) sel = { r1: 0, c1: +d.hc, r2: cur.rows - 1, c2: +d.hc };
  else return;
  marca();
});
$('#vista').addEventListener('mouseover', (e) => {
  const d = e.target.dataset;
  if (drag && d.r != null) {
    sel = box(drag, [+d.r, +d.c]);
    marca();
  }
});
addEventListener('mouseup', () => (drag = null));
$('#bPiu').onclick = () => applica(1);
$('#bMeno').onclick = () => applica(-1);
$('#bUndo').onclick = () => {
  const u = undo.pop();
  if (!u) return;
  bin = u[0];
  mod = u[1];
  aggiorna();
  mostra();
};
