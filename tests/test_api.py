from conftest import XDF


def test_registrazione_doppia_rifiutata(client, utente):
    r = client.post("/api/register", json={"email": utente["email"], "name": "Altro", "password": "password123"})
    assert r.status_code == 409


def test_login(client, utente):
    ok = client.post("/api/login", json={"email": utente["email"], "password": "password123"})
    male = client.post("/api/login", json={"email": utente["email"], "password": "sbagliata1"})
    assert ok.status_code == 200 and male.status_code == 401


def test_me_richiede_il_token(client, utente):
    assert client.get("/api/me").status_code == 401
    assert client.get("/api/me", headers=utente["headers"]).json()["name"] == "Prova"


def test_pubblicare_richiede_il_login(client):
    r = client.post("/api/definitions", json={"name": "Test", "platform": "DSM", "xdf": XDF})
    assert r.status_code == 401


def test_pubblica_legge_e_cancella(client, utente):
    r = client.post("/api/definitions", headers=utente["headers"], json={"name": "Mia", "platform": "DSM", "xdf": XDF})
    nuova = r.json()["id"]
    assert any(d["id"] == nuova for d in client.get("/api/definitions").json())
    assert client.get(f"/api/definitions/{nuova}").json()["xdf"] == XDF
    assert client.delete(f"/api/definitions/{nuova}", headers=utente["headers"]).status_code == 200


def test_non_si_cancella_la_definizione_di_un_altro(client, utente):
    r = client.post("/api/definitions", headers=utente["headers"], json={"name": "Mia", "platform": "DSM", "xdf": XDF})
    altro = client.post("/api/register", json={"email": "x" + utente["email"], "name": "Altro", "password": "password123"})
    h = {"Authorization": "Bearer " + altro.json()["token"]}
    assert client.delete(f"/api/definitions/{r.json()['id']}", headers=h).status_code == 404


def test_xdf_con_entita_xml_rifiutato(client, utente):
    xdf = '<!DOCTYPE x [<!ENTITY a "b">]><XDFFORMAT/>'
    r = client.post("/api/definitions", headers=utente["headers"], json={"name": "Test", "platform": "DSM", "xdf": xdf})
    assert r.status_code == 422


def test_file_che_non_e_un_xdf_rifiutato(client, utente):
    r = client.post("/api/definitions", headers=utente["headers"], json={"name": "Test", "platform": "DSM", "xdf": "<html/>"})
    assert r.status_code == 422
