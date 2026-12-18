function equazione(eq, sz, sg) {
  eq = (eq || 'X').trim();
  if (!/^[0-9X+\-*/().\s]+$/.test(eq)) eq = 'X';
  let f;
  try {
    f = new Function('X', 'return (' + eq + ')');
  } catch {
    f = (x) => x;
  }
  const b = f(0),
    a = f(1) - b,
    lineare = a !== 0 && Math.abs(f(7) - (a * 7 + b)) < 1e-9 * Math.max(1, Math.abs(f(7)));
  let inv = lineare ? (v) => (v - b) / a : null;
  // non lineare: cerco il valore più vicino
  if (!lineare && sz && sz <= 16) {
    const n = 2 ** sz,
      lo = sg ? -n / 2 : 0;
    inv = (v) => {
      let best = lo,
        bd = Infinity;
      for (let r = lo; r < lo + n; r++) {
        const d = Math.abs(f(r) - v);
        if (d < bd) {
          bd = d;
          best = r;
        }
      }
      return best;
    };
  }
  return { f, inv };
}
