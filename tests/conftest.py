import os
import tempfile
import uuid

import pytest
from fastapi.testclient import TestClient

os.environ["NISSHOKU_DB"] = os.path.join(tempfile.mkdtemp(), "test.db")

from app.main import app  # noqa: E402

XDF = "<XDFFORMAT><XDFHEADER></XDFHEADER></XDFFORMAT>"


@pytest.fixture()
def client():
    return TestClient(app)


@pytest.fixture()
def utente(client):
    email = f"{uuid.uuid4().hex[:8]}@esempio.it"
    r = client.post("/api/register", json={"email": email, "name": "Prova", "password": "password123"})
    return {"email": email, "headers": {"Authorization": "Bearer " + r.json()["token"]}}
