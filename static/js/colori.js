const STOPS = [
  [12, 28, 90],
  [47, 107, 255],
  [255, 198, 26],
];
const heat = (t) => {
  const k = Math.max(0, Math.min(1, t)) * 2,
    i = Math.min(1, Math.floor(k)),
    f = k - i,
    a = STOPS[i],
    b = STOPS[i + 1];
  return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * f)).join(',')})`;
};
