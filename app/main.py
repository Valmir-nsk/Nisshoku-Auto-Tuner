import hashlib, hmac, os, secrets, sqlite3, time
from pathlib import Path

import jwt
from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

DB_PATH = os.environ.get("NISSHOKU_DB", "nisshoku.db")
# da impostare in produzione
SECRET = os.environ.get("NISSHOKU_SECRET") or secrets.token_hex(32)
MAX_XDF = 2_000_000  # byte

app = FastAPI(title="Nisshoku Auto Tuner")


def db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


with db() as conn:
    conn.executescript(
        """
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL,
            pw TEXT NOT NULL, created REAL NOT NULL);
        CREATE TABLE IF NOT EXISTS definitions (
            id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id),
            name TEXT NOT NULL, platform TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
            xdf TEXT NOT NULL, created REAL NOT NULL);
        """
    )


def hash_pw(password: str, salt: bytes | None = None) -> str:
    salt = salt or secrets.token_bytes(16)
    h = hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)
    return salt.hex() + ":" + h.hex()


def check_pw(password: str, stored: str) -> bool:
    salt, h = stored.split(":")
    return hmac.compare_digest(hash_pw(password, bytes.fromhex(salt)).split(":")[1], h)


def make_token(user_id: int) -> str:
    return jwt.encode({"sub": str(user_id), "exp": time.time() + 7 * 86400}, SECRET, "HS256")


def current_user(authorization: str = Header(default="")) -> sqlite3.Row:
    try:
        uid = int(jwt.decode(authorization.removeprefix("Bearer "), SECRET, ["HS256"])["sub"])
    except Exception:
        raise HTTPException(401, "Accedi per continuare.")
    with db() as conn:
        user = conn.execute("SELECT * FROM users WHERE id=?", (uid,)).fetchone()
    if not user:
        raise HTTPException(401, "Utente non trovato.")
    return user


class Register(BaseModel):
    email: str = Field(max_length=200)
    name: str = Field(min_length=2, max_length=40)
    password: str = Field(min_length=8, max_length=200)


class Login(BaseModel):
    email: str
    password: str


class NewDefinition(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    platform: str = Field(min_length=2, max_length=60)
    description: str = Field(default="", max_length=500)
    xdf: str


@app.post("/api/register")
def register(body: Register):
    email = body.email.strip().lower()
    if "@" not in email or "." not in email.split("@")[-1]:
        raise HTTPException(422, "Email non valida.")
    try:
        with db() as conn:
            cur = conn.execute(
                "INSERT INTO users (email, name, pw, created) VALUES (?,?,?,?)",
                (email, body.name.strip(), hash_pw(body.password), time.time()),
            )
    except sqlite3.IntegrityError:
        raise HTTPException(409, "Esiste già un account con questa email.")
    return {"token": make_token(cur.lastrowid), "name": body.name.strip()}


@app.post("/api/login")
def login(body: Login):
    with db() as conn:
        user = conn.execute("SELECT * FROM users WHERE email=?", (body.email.strip().lower(),)).fetchone()
    if not user or not check_pw(body.password, user["pw"]):
        raise HTTPException(401, "Email o password errate.")
    return {"token": make_token(user["id"]), "name": user["name"]}


@app.get("/api/me")
def me(user=Depends(current_user)):
    return {"name": user["name"], "email": user["email"]}


@app.get("/api/definitions")
def list_definitions(q: str = ""):
    like = f"%{q}%"
    with db() as conn:
        rows = conn.execute(
            """SELECT d.id, d.name, d.platform, d.description, d.created, u.name AS author
               FROM definitions d JOIN users u ON u.id = d.user_id
               WHERE d.name LIKE ? OR d.platform LIKE ? ORDER BY d.created DESC LIMIT 100""",
            (like, like),
        ).fetchall()
    return [dict(r) for r in rows]


@app.get("/api/definitions/{def_id}")
def get_definition(def_id: int):
    with db() as conn:
        row = conn.execute("SELECT id, name, platform, xdf FROM definitions WHERE id=?", (def_id,)).fetchone()
    if not row:
        raise HTTPException(404, "Definizione non trovata.")
    return dict(row)


@app.post("/api/definitions")
def add_definition(body: NewDefinition, user=Depends(current_user)):
    xdf = body.xdf
    if len(xdf.encode()) > MAX_XDF:
        raise HTTPException(413, "File XDF troppo grande (massimo 2 MB).")
    if "<!DOCTYPE" in xdf or "<!ENTITY" in xdf:
        raise HTTPException(422, "XDF non valido.")  # blocca le entità XML
    if "<XDFFORMAT" not in xdf and "<XDFHEADER" not in xdf:
        raise HTTPException(422, "Il file non sembra un XDF di TunerPro.")
    with db() as conn:
        cur = conn.execute(
            "INSERT INTO definitions (user_id, name, platform, description, xdf, created) VALUES (?,?,?,?,?,?)",
            (user["id"], body.name.strip(), body.platform.strip(), body.description.strip(), xdf, time.time()),
        )
    return {"id": cur.lastrowid}


@app.delete("/api/definitions/{def_id}")
def delete_definition(def_id: int, user=Depends(current_user)):
    with db() as conn:
        cur = conn.execute("DELETE FROM definitions WHERE id=? AND user_id=?", (def_id, user["id"]))
    if not cur.rowcount:
        raise HTTPException(404, "Definizione non trovata o non è tua.")
    return {"deleted": def_id}


# deve restare per ultima
app.mount("/", StaticFiles(directory=Path(__file__).parent.parent / "static", html=True), name="static")
