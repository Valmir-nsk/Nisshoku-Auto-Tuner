async function api(p, o = {}) {
  const h = { 'Content-Type': 'application/json' };
  if (tok) h.Authorization = 'Bearer ' + tok;
  const r = await fetch('/api' + p, { ...o, headers: h }),
    j = await r.json().catch(() => ({}));
  if (!r.ok) throw Error(j.detail || 'Errore ' + r.status);
  return j;
}
const msg = (t) => ($('#msg').textContent = t || '');
function conto() {
  $('#conto').innerHTML = tok
    ? `<div class="dlg" style="padding:0"><p>Accesso come <b>${esc(utente)}</b>.</p>
   <input id="pNome" placeholder="Nome della definizione" maxlength="80"><input id="pPiatt" placeholder="Piattaforma, ad esempio DSM 2G 4G63" maxlength="60"><input id="pDesc" placeholder="Note (facoltative)" maxlength="500">
   <div class="riga"><button class="btn sole" id="pPubb" ${xdfTesto ? '' : 'disabled'}>Pubblica l’XDF aperto</button><button class="btn" id="pEsci">Esci</button></div></div>`
    : `<div class="dlg" style="padding:0"><p>Accedi per pubblicare le tue definizioni. Per scaricarle non serve.</p>
   <input id="aMail" type="email" placeholder="Email" autocomplete="email"><input id="aNome" placeholder="Nome pubblico (solo per registrarti)" maxlength="40"><input id="aPass" type="password" placeholder="Password, almeno 8 caratteri" autocomplete="current-password">
   <div class="riga"><button class="btn sole" id="aEntra">Accedi</button><button class="btn" id="aReg">Registrati</button></div></div>`;
  const sess = (r) => {
    tok = r.token;
    utente = r.name;
    try {
      localStorage.setItem('nt_tok', tok);
      localStorage.setItem('nt_user', utente);
    } catch {}
    msg('');
    conto();
  };
  const go = (p) => async () => {
    try {
      sess(
        await api(p, {
          method: 'POST',
          body: JSON.stringify({
            email: $('#aMail').value,
            name: $('#aNome').value,
            password: $('#aPass').value,
          }),
        }),
      );
    } catch (e) {
      msg(e.message);
    }
  };
  if (!tok) {
    $('#aEntra').onclick = go('/login');
    $('#aReg').onclick = go('/register');
  } else {
    $('#pEsci').onclick = () => {
      tok = '';
      utente = '';
      try {
        localStorage.removeItem('nt_tok');
        localStorage.removeItem('nt_user');
      } catch {}
      conto();
    };
    $('#pPubb').onclick = async () => {
      try {
        await api('/definitions', {
          method: 'POST',
          body: JSON.stringify({
            name: $('#pNome').value,
            platform: $('#pPiatt').value,
            description: $('#pDesc').value,
            xdf: xdfTesto,
          }),
        });
        msg('Definizione pubblicata.');
        lista();
      } catch (e) {
        msg(e.message);
      }
    };
  }
}
async function lista() {
  try {
    const l = await api('/definitions?q=' + encodeURIComponent($('#libQ').value));
    $('#libLista').innerHTML =
      l
        .map(
          (d) =>
            `<li><span><b>${esc(d.name)}</b><small>${esc(d.platform)}, di ${esc(d.author)}</small></span><button class="btn" data-id="${d.id}">Apri</button></li>`,
        )
        .join('') || '<li>Nessuna definizione trovata.</li>';
  } catch (e) {
    $('#libLista').innerHTML =
      '<li>La libreria richiede il server: avvia l’app con uvicorn (vedi README).</li>';
  }
}
$('#bLib').onclick = () => {
  $('#lib').showModal();
  msg('');
  conto();
  lista();
};
$('#libChiudi').onclick = () => $('#lib').close();
$('#libQ').oninput = lista;
$('#libLista').onclick = async (e) => {
  const id = e.target.dataset.id;
  if (!id) return;
  try {
    const d = await api('/definitions/' + id);
    caricaXDF(d.xdf, d.name + '.xdf');
    $('#lib').close();
  } catch (er) {
    msg(er.message);
  }
};
