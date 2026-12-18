const { JSDOM } = require('jsdom');
const path = require('path');

// apre la pagina vera (con tutti gli script) e la passa alla prova
async function conPagina(prova) {
  const dom = await JSDOM.fromFile(path.join(__dirname, '../../static/index.html'), {
    runScripts: 'dangerously',
    resources: 'usable',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  const ctx = new Proxy(
    {},
    { get: (o, k) => (k in o ? o[k] : () => {}), set: (o, k, v) => ((o[k] = v), true) },
  );
  w.HTMLCanvasElement.prototype.getContext = () => ctx;
  if (w.document.readyState !== 'complete')
    await new Promise((ok) => w.addEventListener('load', ok));
  try {
    await prova(w);
  } finally {
    w.close();
  }
}

// BIN da 256 byte con una mappa 3x2 all'indirizzo 0x10 e il suo XDF
function caricaProva(w, valori, eq = 'X') {
  const xdf = `<XDFFORMAT><XDFHEADER></XDFHEADER><XDFTABLE><title>Mappa prova</title>
    <XDFAXIS id="z"><EMBEDDEDDATA mmedaddress="0x10" mmedelementsizebits="8" mmedrowcount="2" mmedcolcount="3"/>
    <MATH equation="${eq}"/></XDFAXIS></XDFTABLE></XDFFORMAT>`;
  w.eval(
    `bin = new Uint8Array(256); ${JSON.stringify(valori)}.forEach((v, i) => (bin[16 + i] = v)); orig = bin.slice(); binNome = 'prova.bin'`,
  );
  w.eval(`caricaXDF(${JSON.stringify(xdf)}, 'prova.xdf')`);
}

const valori = (w) => w.eval('Array.from(bin.slice(16, 22)).join(",")');

module.exports = { conPagina, caricaProva, valori };
