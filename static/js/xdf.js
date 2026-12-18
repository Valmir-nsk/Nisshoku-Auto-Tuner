function leggiXDF(testo) {
  const d = new DOMParser().parseFromString(testo, 'text/xml');
  if (d.querySelector('parsererror')) throw Error('Il file non è un XDF valido.');
  const bo = d.querySelector('BASEOFFSET'),
    off = bo
      ? (Number(bo.getAttribute('offset')) || 0) * (bo.getAttribute('subtract') === '1' ? -1 : 1)
      : 0;
  const num = (e, a, df) => {
    const v = e && e.getAttribute(a);
    return v == null || v === '' ? df : Number(v);
  };
  const asse = (a) => {
    const e = a.querySelector('EMBEDDEDDATA'),
      m = a.querySelector('MATH'),
      ad = e && e.getAttribute('mmedaddress');
    return {
      e,
      addr: ad != null ? Number(ad) + off : null,
      size: num(e, 'mmedelementsizebits', 8),
      fl: num(e, 'mmedtypeflags', 0),
      eq: m ? m.getAttribute('equation') : 'X',
      u: (a.querySelector('units') || {}).textContent || '',
      n: Number((a.querySelector('indexcount') || {}).textContent) || 0,
      lab: [...a.querySelectorAll('LABEL')].map((l, i) => {
        const v = Number(l.getAttribute('value'));
        return isNaN(v) ? i : v;
      }),
    };
  };
  return [...d.querySelectorAll('XDFTABLE')]
    .map((t) => {
      const ax = {};
      t.querySelectorAll(':scope > XDFAXIS').forEach((a) => (ax[a.getAttribute('id')] = asse(a)));
      const z = ax.z;
      if (!z || !z.e || z.addr == null) return null;
      const cols = num(z.e, 'mmedcolcount', 0) || (ax.x && ax.x.n) || 1,
        rows = num(z.e, 'mmedrowcount', 0) || (ax.y && ax.y.n) || 1;
      // passi in bit
      const cs = Math.abs(num(z.e, 'mmedminorstridebits', 0)) || z.size,
        rs = Math.abs(num(z.e, 'mmedmajorstridebits', 0)) || cs * cols;
      return {
        titolo: ((t.querySelector(':scope > title') || {}).textContent || '(senza titolo)').trim(),
        rows,
        cols,
        z: { ...z, cs: cs / 8, rs: rs / 8 },
        x: ax.x,
        y: ax.y,
      };
    })
    .filter(Boolean);
}

function valoriAsse(a, n) {
  if (a && a.addr != null) {
    const q = equazione(a.eq).f;
    return Array.from({ length: n }, (_, i) => q(rd(a.addr + (i * a.size) / 8, a.size, a.fl)));
  }
  if (a && a.lab.length) return a.lab.slice(0, n);
  return Array.from({ length: n }, (_, i) => i);
}
const griglia = (t) => {
  const q = equazione(t.z.eq).f;
  return Array.from({ length: t.rows }, (_, r) =>
    Array.from({ length: t.cols }, (_, c) =>
      q(rd(t.z.addr + r * t.z.rs + c * t.z.cs, t.z.size, t.z.fl)),
    ),
  );
};
const fmt = (v) => (isNaN(v) ? '—' : String(+v.toFixed(2)));
