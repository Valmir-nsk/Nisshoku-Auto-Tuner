# Nisshoku Auto Tuner

Editor di mappe ECU nel browser. Apri un file BIN insieme alla sua definizione XDF di TunerPro, modifica le mappe, guardale come tabella, grafico 2D o superficie 3D e salva il BIN modificato. I file vengono letti in locale nel browser e non vengono mai caricati. Un piccolo backend FastAPI gestisce gli utenti e una libreria condivisa di definizioni XDF.

Video dimostrativo: https://youtu.be/pHADNrSulI4

## Funzioni
- Apertura di BIN e XDF (pulsanti o trascinamento)
- Elenco mappe con ricerca, tabella a colori (dal blu al giallo), grafico 2D, superficie 3D e vista esadecimale
- Modifica della singola cella, oppure selezione di un'area (clic, trascinamento, Maiusc+clic, intestazione di riga o colonna) e + o − con passo in valori o in percento
- Anche le mappe con equazione non lineare (ad esempio AFR) sono modificabili: il valore digitato viene arrotondato al più vicino che la centralina può memorizzare
- Annulla (fino a 40 passaggi)
- Report modifiche: confronta il BIN modificato con l'originale; scaricalo come pagina web (da lì lo stampi o lo salvi in PDF), oppure esporta un CSV
- Account (registrazione, accesso) e libreria di definizioni XDF

## Avvio
    python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    uvicorn app.main:app --reload

Apri http://127.0.0.1:8000. L'editor funziona anche senza server (apri `static/index.html`); account e libreria richiedono il server. In produzione imposta la variabile `NISSHOKU_SECRET`.

## Struttura del progetto
    app/main.py          backend FastAPI: account (JWT) e libreria XDF (SQLite)
    static/index.html    struttura della pagina
    static/css/stile.css stile
    static/js/           script semplici caricati in ordine, senza compilazione
      stato.js           stato condiviso e funzioni di utilità
      colori.js          scala di colori dal blu al giallo
      bin.js             lettura e scrittura dei valori nel BIN (8/16/32 bit)
      equazioni.js       equazioni XDF e la loro inversa
      xdf.js             lettura dell'XDF (tabelle, assi, indirizzi)
      vista.js           elenco mappe, tabella a colori, grafico 2D, superficie 3D, esadecimale
      eventi.js          apertura file, modifica di una cella, salvataggio del BIN
      modifica.js        selezione, + e −, annulla
      report.js          report modifiche (pagina stampabile e CSV)
      account.js         accesso, registrazione e libreria XDF
      main.js            avvio

## Test
    pip install -r requirements.txt -r requirements-dev.txt
    pytest          # backend: account, libreria, controlli sugli upload
    npm ci && npm test   # frontend: equazioni, lettura/scrittura del BIN, lettura XDF, modifica, annulla, report

Entrambi partono a ogni push con GitHub Actions (`.github/workflows/test.yml`).

## Tecnologie
Python (FastAPI, Uvicorn, Pydantic, PyJWT, sqlite3), SQL (SQLite), JavaScript puro (File API, DataView, DOMParser, Canvas 2D, Fetch), HTML, CSS, XML (XDF), JWT.

## Stato e prossimi passi
Fatto: tabelle XDF con assi X/Y, equazioni lineari e non lineari, offset base, modifica, annulla, report modifiche, account e libreria.
Prossimi: test automatici e CI, confronto tra BIN, costanti XDF, dati a 16/32 bit e in virgola mobile, checksum.

Gentilmente utilizza solo file tuoi e non pubblicare ROM di terzi.

## Autore
Valmir Mustafi - [LinkedIn](https://www.linkedin.com/in/valmir-mustafi-/) - [Instagram @nisshoku_auto](https://www.instagram.com/nisshoku_auto/)
