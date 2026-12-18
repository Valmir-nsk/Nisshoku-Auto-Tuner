# Nisshoku Auto Tuner

A browser-based ECU map editor. Open a BIN file together with its TunerPro XDF definition, edit the maps, inspect them as a table, a 2D chart or a 3D surface, and save the modified BIN. Files are read locally in the browser and never uploaded. A small FastAPI backend provides user accounts and a shared library of XDF definitions.

Demo video: https://youtu.be/pHADNrSulI4

## Features
- Open BIN and XDF files (buttons or drag and drop)
- Map list with search, colour-coded table (blue to yellow), 2D chart, 3D surface and hex view
- Edit single cells, or select an area (click, drag, Shift+click, row or column header) and apply + or − with a step in values or percent
- Maps with non-linear equations (for example AFR) are editable too: the typed value snaps to the nearest value the ECU can store
- Undo (up to 40 steps)
- Change report: compares the edited BIN with the original; download it as a web page (print or save as PDF from there), or export a CSV
- Accounts (register, login) and a library of XDF definitions

## Run
    python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    uvicorn app.main:app --reload

Open http://127.0.0.1:8000. The editor also works without the server (open `static/index.html`); accounts and the library need it. In production set the `NISSHOKU_SECRET` environment variable.

## Project structure
    app/main.py          FastAPI backend: accounts (JWT) and XDF library (SQLite)
    static/index.html    page markup
    static/css/stile.css styles
    static/js/           plain scripts loaded in order, no build step
      stato.js           shared state and helpers
      colori.js          blue-to-yellow colour scale
      bin.js             read/write values in the BIN (8/16/32 bit)
      equazioni.js       XDF equations and their inverse
      xdf.js             XDF parsing (tables, axes, addresses)
      vista.js           map list, colour table, 2D chart, 3D surface, hex view
      eventi.js          opening files, editing a cell, saving the BIN
      modifica.js        selection, + and -, undo
      report.js          change report (printable page and CSV)
      account.js         login, registration and XDF library
      main.js            start-up

## Tests
    pip install -r requirements.txt -r requirements-dev.txt
    pytest          # backend: accounts, library, upload checks
    npm ci && npm test   # frontend: equations, BIN read/write, XDF parsing, editing, undo, report

Both run on every push through GitHub Actions (`.github/workflows/test.yml`).

## Stack
Python (FastAPI, Uvicorn, Pydantic, PyJWT, sqlite3), SQL (SQLite), vanilla JavaScript (File API, DataView, DOMParser, Canvas 2D, Fetch), HTML, CSS, XML (XDF), JWT.

## Status and roadmap
Done: XDF tables with X/Y axes, linear and non-linear equations, base offset, editing, undo, change report, accounts and library.
Next: automated tests and CI, BIN comparison, XDF constants, 16/32-bit and float data, checksums.

Use only your own files and do not publish third-party ROMs.

## Author
Valmir Mustafi - [LinkedIn](https://www.linkedin.com/in/valmir-mustafi-/) - [Instagram @nisshoku_auto](https://www.instagram.com/nisshoku_auto/)
