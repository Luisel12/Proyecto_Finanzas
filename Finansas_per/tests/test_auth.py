"""
Tests para los endpoints de autenticación:
  POST /auth/register
  POST /auth/login
  POST /auth/refresh
  GET  /auth/me
"""
from tests.conftest import VALID_USER


# ─────────────────────────────────────────────
# /auth/register
# ─────────────────────────────────────────────

class TestRegister:
    def test_registro_exitoso(self, client):
        res = client.post("/auth/register", json=VALID_USER)
        assert res.status_code == 201
        data = res.json()
        assert data["email"] == VALID_USER["email"]
        assert data["username"] == VALID_USER["username"]
        assert "id" in data
        assert "hashed_password" not in data  # nunca debe exponerse

    def test_email_duplicado(self, client):
        client.post("/auth/register", json=VALID_USER)
        res = client.post("/auth/register", json=VALID_USER)
        assert res.status_code == 400
        assert "email" in res.json()["detail"].lower()

    def test_username_duplicado(self, client):
        client.post("/auth/register", json=VALID_USER)
        otro = {**VALID_USER, "email": "otro@example.com"}
        res = client.post("/auth/register", json=otro)
        assert res.status_code == 400
        assert "usuario" in res.json()["detail"].lower()

    def test_password_muy_corta(self, client):
        res = client.post("/auth/register", json={**VALID_USER, "password": "Ab1"})
        assert res.status_code == 422

    def test_password_sin_mayuscula(self, client):
        res = client.post("/auth/register", json={**VALID_USER, "password": "password1"})
        assert res.status_code == 422

    def test_password_sin_numero(self, client):
        res = client.post("/auth/register", json={**VALID_USER, "password": "Password"})
        assert res.status_code == 422

    def test_email_invalido(self, client):
        res = client.post("/auth/register", json={**VALID_USER, "email": "no-es-email"})
        assert res.status_code == 422

    def test_username_muy_corto(self, client):
        res = client.post("/auth/register", json={**VALID_USER, "username": "ab"})
        assert res.status_code == 422


# ─────────────────────────────────────────────
# /auth/login
# ─────────────────────────────────────────────

class TestLogin:
    def _register(self, client):
        client.post("/auth/register", json=VALID_USER)

    def test_login_con_email(self, client):
        self._register(client)
        res = client.post(
            "/auth/login",
            data={"username": VALID_USER["email"], "password": VALID_USER["password"]},
        )
        assert res.status_code == 200
        data = res.json()
        assert "access_token" in data
        assert "refresh_token" in data
        assert data["token_type"] == "bearer"

    def test_login_con_username(self, client):
        self._register(client)
        res = client.post(
            "/auth/login",
            data={"username": VALID_USER["username"], "password": VALID_USER["password"]},
        )
        assert res.status_code == 200

    def test_password_incorrecta(self, client):
        self._register(client)
        res = client.post(
            "/auth/login",
            data={"username": VALID_USER["email"], "password": "WrongPass1"},
        )
        assert res.status_code == 401

    def test_usuario_inexistente(self, client):
        res = client.post(
            "/auth/login",
            data={"username": "noexiste@example.com", "password": "Password1"},
        )
        assert res.status_code == 401


# ─────────────────────────────────────────────
# /auth/refresh
# ─────────────────────────────────────────────

class TestRefresh:
    def _login(self, client):
        client.post("/auth/register", json=VALID_USER)
        res = client.post(
            "/auth/login",
            data={"username": VALID_USER["email"], "password": VALID_USER["password"]},
        )
        return res.json()

    def test_refresh_exitoso(self, client):
        tokens = self._login(client)
        res = client.post("/auth/refresh", json={"refresh_token": tokens["refresh_token"]})
        assert res.status_code == 200
        nuevos = res.json()
        assert "access_token" in nuevos
        assert "refresh_token" in nuevos

    def test_refresh_con_access_token_falla(self, client):
        tokens = self._login(client)
        # Enviar el access_token donde se espera un refresh_token
        res = client.post("/auth/refresh", json={"refresh_token": tokens["access_token"]})
        assert res.status_code == 401

    def test_refresh_token_invalido(self, client):
        res = client.post("/auth/refresh", json={"refresh_token": "token.falso.aqui"})
        assert res.status_code == 401


# ─────────────────────────────────────────────
# GET /auth/me
# ─────────────────────────────────────────────

class TestMe:
    def _get_access_token(self, client):
        client.post("/auth/register", json=VALID_USER)
        res = client.post(
            "/auth/login",
            data={"username": VALID_USER["email"], "password": VALID_USER["password"]},
        )
        return res.json()["access_token"]

    def test_me_autenticado(self, client):
        token = self._get_access_token(client)
        res = client.get("/auth/me", headers={"Authorization": f"Bearer {token}"})
        assert res.status_code == 200
        data = res.json()
        assert data["email"] == VALID_USER["email"]
        assert data["username"] == VALID_USER["username"]

    def test_me_sin_token(self, client):
        res = client.get("/auth/me")
        assert res.status_code == 401

    def test_me_token_invalido(self, client):
        res = client.get("/auth/me", headers={"Authorization": "Bearer token.falso"})
        assert res.status_code == 401
