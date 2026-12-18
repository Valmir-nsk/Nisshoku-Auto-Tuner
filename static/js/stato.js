const $ = (s) => document.querySelector(s),
  esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
let bin = null,
  binNome = '',
  xdfTesto = '',
  xdfNome = '',
  tabelle = [],
  cur = null,
  scheda = 'tab',
  mod = new Set(),
  tok = '',
  utente = '',
  sel = null,
  undo = [],
  drag = null,
  orig = null,
  ultimoReport = [];
try {
  tok = localStorage.getItem('nt_tok') || '';
  utente = localStorage.getItem('nt_user') || '';
} catch {}
