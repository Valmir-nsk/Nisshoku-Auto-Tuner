const lim = (a, sz) => bin && a >= 0 && a + sz / 8 <= bin.length;
function rd(a, sz, fl) {
  if (!lim(a, sz)) return NaN;
  const d = new DataView(bin.buffer),
    le = !!(fl & 2),
    sg = !!(fl & 1);
  return sz === 8
    ? sg
      ? d.getInt8(a)
      : d.getUint8(a)
    : sz === 16
      ? sg
        ? d.getInt16(a, le)
        : d.getUint16(a, le)
      : sz === 32
        ? sg
          ? d.getInt32(a, le)
          : d.getUint32(a, le)
        : NaN;
}
function wr(a, sz, fl, v) {
  if (!lim(a, sz)) return;
  const d = new DataView(bin.buffer),
    le = !!(fl & 2),
    sg = !!(fl & 1);
  if (sz === 8) sg ? d.setInt8(a, v) : d.setUint8(a, v);
  else if (sz === 16) sg ? d.setInt16(a, v, le) : d.setUint16(a, v, le);
  else if (sz === 32) sg ? d.setInt32(a, v, le) : d.setUint32(a, v, le);
}
