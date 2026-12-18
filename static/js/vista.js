function aggiorna() {
  const el = $('#elenco'),
    q = $('#cerca').value.toLowerCase();
  el.innerHTML = tabelle
    .map((t, i) => ({ t, i }))
    .filter((o) => o.t.titolo.toLowerCase().includes(q))
    .map(
      (o) =>
        `<li data-i="${o.i}" class="${o.t === cur ? 'on' : ''} ${mod.has(o.t.titolo) ? 'mod' : ''}"><span>${esc(o.t.titolo)}</span><small>0x${o.t.z.addr.toString(16).toUpperCase()}, ${o.t.cols}×${o.t.rows}</small></li>`,
    )
    .join('');
  $('#vuoto').hidden = tabelle.length > 0;
  $('#sBin').textContent = 'BIN: ' + (bin ? `${binNome} (${bin.length} byte)` : 'nessuno');
  $('#sXdf').textContent = 'XDF: ' + (xdfNome ? `${xdfNome} (${tabelle.length} mappe)` : 'nessuno');
  $('#sMod').innerHTML = mod.size
    ? `<span class="ok">${mod.size} ${mod.size === 1 ? 'mappa modificata' : 'mappe modificate'}</span>`
    : '';
  $('#bEsp').disabled = $('#bRep').disabled = !mod.size;
  $('#bUndo').disabled = !undo.length;
  marca();
}
function hexdump(ini, righe, a, n) {
  let s = '';
  for (let r = 0; r < righe; r++) {
    const o = ini + r * 16;
    if (o >= bin.length) break;
    s += o.toString(16).toUpperCase().padStart(6, '0') + '  ';
    for (let i = 0; i < 16 && o + i < bin.length; i++) {
      const p = o + i,
        h = bin[p].toString(16).toUpperCase().padStart(2, '0');
      s += (p >= a && p < a + n ? `<b>${h}</b>` : h) + ' ';
    }
    s += '\n';
  }
  return `<pre class="hex">${s}</pre>`;
}
function mostra() {
  $('#testa').hidden = !cur;
  if (!cur) {
    $('#vista').innerHTML = bin
      ? `<p class="nota">BIN caricato: ${esc(binNome)}, ${bin.length} byte. Ora apri il suo XDF per vedere le mappe.</p>` +
        hexdump(0, 32, 0, 0)
      : '<div class="vuota"><p>Nessuna mappa aperta.<br>Apri un BIN e il suo XDF, oppure trascinali nella finestra.<br>I file restano sul tuo computer.</p></div>';
    return;
  }
  $('#titolo').textContent = cur.titolo;
  $('#ops').hidden = !bin;
  document
    .querySelectorAll('.sched button')
    .forEach((b) => b.classList.toggle('on', b.dataset.t === scheda));
  const v = $('#vista');
  if (!bin) {
    v.innerHTML =
      '<div class="vuota"><p>Apri il file BIN per vedere i valori di questa mappa.</p></div>';
    return;
  }
  const g = griglia(cur);
  if (g.flat().every(isNaN)) {
    v.innerHTML =
      '<div class="vuota"><p>Gli indirizzi di questa mappa cadono fuori dal BIN. Controlla che BIN e XDF siano della stessa centralina.</p></div>';
    return;
  }
  const xs = valoriAsse(cur.x, cur.cols),
    ys = valoriAsse(cur.y, cur.rows),
    all = g.flat().filter((n) => !isNaN(n)),
    mn = Math.min(...all),
    mx = Math.max(...all),
    sp = mx - mn || 1;
  if (scheda === 'tab') {
    const ed = !!equazione(cur.z.eq, cur.z.size, cur.z.fl & 1).inv;
    v.innerHTML =
      `<table><tr><th>${esc((cur.y && cur.y.u) || '')}</th>${xs.map((x, j) => `<th data-hc="${j}">${fmt(x)}</th>`).join('')}</tr>` +
      g
        .map(
          (r, i) =>
            `<tr><th data-hr="${i}">${fmt(ys[i])}</th>` +
            r
              .map((n, j) => {
                const t = (n - mn) / sp;
                return `<td><input data-r="${i}" data-c="${j}" value="${fmt(n)}" ${ed ? '' : 'disabled'} style="background:${heat(t)};color:${t > 0.75 ? '#060b20' : '#eaf0ff'}" aria-label="riga ${i + 1}, colonna ${j + 1}"></td>`;
              })
              .join('') +
            '</tr>',
        )
        .join('') +
      `</table><p class="nota">Unità: ${esc(cur.z.u || 'non indicata')}. ${ed ? 'Cambia un valore e premi Invio: viene scritto nel BIN in memoria, arrotondato al valore più vicino che la centralina può rappresentare.' : 'Questa mappa è a 32 bit con equazione non lineare e per ora è in sola lettura.'}</p>`;
    marca();
  } else if (scheda === 'hx') {
    v.innerHTML =
      hexdump(
        Math.max(0, ((cur.z.addr >> 4) << 4) - 32),
        32,
        cur.z.addr,
        Math.ceil((cur.rows * cur.cols * cur.z.size) / 8),
      ) + '<p class="nota">I byte evidenziati in giallo sono quelli di questa mappa.</p>';
  } else {
    v.innerHTML =
      '<canvas width="1000" height="520"></canvas><p class="nota">' +
      (scheda === 'd2'
        ? 'Ogni linea è una riga della mappa, dal blu (prima riga) al giallo (ultima).'
        : 'Trascina per ruotare, rotella per lo zoom.') +
      '</p>';
    const cv = v.querySelector('canvas');
    scheda === 'd2' ? grafico2d(cv, g, xs, ys, mn, sp) : superficie3d(cv, g, mn, sp);
  }
}
function grafico2d(cv, g, xs, ys, mn, sp) {
  const c = cv.getContext('2d'),
    W = cv.width,
    H = cv.height,
    p = 54;
  c.font = '12px JetBrains Mono,monospace';
  c.strokeStyle = '#1d2c63';
  c.fillStyle = '#8fa3d9';
  for (let i = 0; i <= 4; i++) {
    const y = p + ((H - 2 * p) * i) / 4;
    c.beginPath();
    c.moveTo(p, y);
    c.lineTo(W - p, y);
    c.stroke();
    c.fillText(fmt(mn + sp * (1 - i / 4)), 6, y + 4);
  }
  const px = (i) => p + ((W - 2 * p) * i) / Math.max(1, xs.length - 1),
    py = (v) => p + (H - 2 * p) * (1 - (v - mn) / sp),
    passo = Math.ceil(xs.length / 12);
  xs.forEach((x, i) => {
    if (i % passo === 0) c.fillText(fmt(x), px(i) - 10, H - p + 22);
  });
  g.forEach((r, ri) => {
    c.strokeStyle = heat(g.length > 1 ? ri / (g.length - 1) : 1);
    c.lineWidth = 2.2;
    c.beginPath();
    r.forEach((v, i) => (i ? c.lineTo(px(i), py(v)) : c.moveTo(px(i), py(v))));
    c.stroke();
  });
}
let rot = { a: 0.7, b: 0.95, z: 1 };
function superficie3d(cv, g, mn, sp) {
  const R = g.length,
    C = g[0].length;
  if (R < 2 || C < 2) {
    cv.getContext('2d').fillText('Servono almeno 2×2 celle per la superficie.', 20, 30);
    return;
  }
  const disegna = () => {
    const c = cv.getContext('2d'),
      W = cv.width,
      H = cv.height,
      ca = Math.cos(rot.a),
      sa = Math.sin(rot.a),
      cb = Math.cos(rot.b),
      sb = Math.sin(rot.b),
      s = Math.min(W, H) * 0.34 * rot.z;
    c.clearRect(0, 0, W, H);
    const P = (r, k) => {
      const x = (k / (C - 1) - 0.5) * 2,
        y = (r / (R - 1) - 0.5) * 2,
        z = ((g[r][k] - mn) / sp - 0.5) * 1.2,
        x1 = x * ca - y * sa,
        y1 = x * sa + y * ca;
      return [W / 2 + x1 * s * 1.15, H / 2 + (y1 * sb - z * cb) * s * 1.15, (g[r][k] - mn) / sp];
    };
    const q = [];
    for (let r = 0; r < R - 1; r++)
      for (let k = 0; k < C - 1; k++) {
        const p = [P(r, k), P(r, k + 1), P(r + 1, k + 1), P(r + 1, k)];
        q.push({
          p,
          y: (p[0][1] + p[1][1] + p[2][1] + p[3][1]) / 4,
          t: (p[0][2] + p[1][2] + p[2][2] + p[3][2]) / 4,
        });
      }
    q.sort((u, w) => u.y - w.y).forEach((o) => {
      c.beginPath();
      o.p.forEach((pt, i) => (i ? c.lineTo(pt[0], pt[1]) : c.moveTo(pt[0], pt[1])));
      c.closePath();
      c.fillStyle = heat(o.t);
      c.fill();
      c.strokeStyle = '#060b2088';
      c.lineWidth = 1;
      c.stroke();
    });
  };
  disegna();
  let giu = null;
  cv.onpointerdown = (e) => {
    giu = [e.clientX, e.clientY];
    cv.setPointerCapture(e.pointerId);
  };
  cv.onpointerup = () => (giu = null);
  cv.onpointermove = (e) => {
    if (!giu) return;
    rot.a += (e.clientX - giu[0]) * 0.01;
    rot.b = Math.max(0.1, Math.min(1.5, rot.b + (e.clientY - giu[1]) * 0.01));
    giu = [e.clientX, e.clientY];
    disegna();
  };
  cv.onwheel = (e) => {
    e.preventDefault();
    rot.z = Math.max(0.4, Math.min(2.5, rot.z * (e.deltaY < 0 ? 1.08 : 0.92)));
    disegna();
  };
}
