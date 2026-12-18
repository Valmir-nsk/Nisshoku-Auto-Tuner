const { test } = require('node:test');
const assert = require('node:assert/strict');
const { conPagina, caricaProva, valori } = require('./pagina');

const passo = (w, v, modo) => {
  w.document.querySelector('#passo').value = v;
  w.document.querySelector('#modo').value = modo;
};

test("equazione lineare: l'inversa riporta al valore grezzo", () =>
  conPagina((w) => {
    const q = w.eval("equazione('X*0.5+3', 8, 0)");
    assert.equal(q.f(10), 8);
    assert.equal(q.inv(8), 10);
  }));

test('equazione non lineare: trova il valore grezzo più vicino', () =>
  conPagina((w) => {
    const q = w.eval("equazione('1470/X', 8, 0)");
    assert.equal(q.inv(14.7), 100);
    assert.equal(1470 / q.inv(12.3), 12.25);
  }));

test("un'equazione con caratteri non ammessi viene ignorata", () =>
  conPagina((w) => {
    assert.equal(w.eval("equazione('alert(1)').f(5)"), 5);
  }));

test('lettura e scrittura nel BIN: 16 bit, ordine dei byte, segno, fuori file', () =>
  conPagina((w) => {
    w.eval('bin = new Uint8Array(16)');
    w.eval('wr(0, 16, 0, 0x1234)');
    assert.equal(w.eval('bin[0]'), 0x12);
    w.eval('wr(2, 16, 2, 0x1234)');
    assert.equal(w.eval('bin[2]'), 0x34);
    w.eval('wr(4, 8, 1, -5)');
    assert.equal(w.eval('rd(4, 8, 1)'), -5);
    assert.ok(Number.isNaN(w.eval('rd(15, 16, 0)')));
  }));

test('XDF: righe, colonne e offset base', () =>
  conPagina((w) => {
    const xdf = `<XDFFORMAT><XDFHEADER><BASEOFFSET offset="16" subtract="0"/></XDFHEADER><XDFTABLE><title>T</title>
      <XDFAXIS id="z"><EMBEDDEDDATA mmedaddress="0x10" mmedelementsizebits="8" mmedrowcount="2" mmedcolcount="3"/></XDFAXIS></XDFTABLE></XDFFORMAT>`;
    const t = w.eval(`leggiXDF(${JSON.stringify(xdf)})`);
    assert.equal(t.length, 1);
    assert.equal(t[0].rows, 2);
    assert.equal(t[0].cols, 3);
    assert.equal(t[0].z.addr, 32);
  }));

test('+ in percentuale cambia le celle e annulla le ripristina', () =>
  conPagina((w) => {
    caricaProva(w, [100, 100, 100, 100, 100, 100]);
    passo(w, '2', 'pct');
    w.eval('applica(1)');
    assert.equal(valori(w), '102,102,102,102,102,102');
    assert.equal(w.eval('mod.size'), 1);
    w.document.querySelector('#bUndo').click();
    assert.equal(valori(w), '100,100,100,100,100,100');
    assert.equal(w.eval('mod.size'), 0);
  }));

test('un passo troppo piccolo non cambia nulla e lo dice', () =>
  conPagina((w) => {
    caricaProva(w, [100, 100, 100, 100, 100, 100]);
    passo(w, '0.3', 'pct');
    w.eval('applica(1)');
    assert.equal(valori(w), '100,100,100,100,100,100');
    assert.equal(w.eval('mod.size'), 0);
    assert.match(w.document.querySelector('#selInfo').textContent, /invariate/);
  }));

test('il report elenca le celle cambiate, con il logo e senza nomi', () =>
  conPagina((w) => {
    caricaProva(w, [100, 100, 100, 100, 100, 100]);
    passo(w, '2', 'pct');
    w.eval('applica(1)');
    assert.equal(w.eval('modifiche().length'), 6);
    const html = w.eval('docReport(modifiche())');
    assert.ok(html.includes('class="logo"') && html.includes('Mappa prova'));
    assert.ok(!html.includes('Valmir'));
  }));
