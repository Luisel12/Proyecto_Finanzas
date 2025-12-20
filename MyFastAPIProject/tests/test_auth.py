from fastapi.testclient import TestClient

# Datos de prueba
email_test = "login_test@example.com"
password_test = "Password123!"

def test_login_success(client: TestClient):
    # 1. Crear usuario
    client.post(
        "/users/register",
        json={"email": email_test, "password": password_test}
    )

    # 2. Login exitoso
    response = client.post(
        "/auth/login",
        json={"email": email_test, "password": password_test} 
    )
    
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"

def test_login_wrong_password(client: TestClient):
    # 1. Crear usuario
    client.post(
        "/users/register",
        json={"email": "wrong_pass@example.com", "password": password_test}
    )

    # 2. Login fallido (CORREGIDO: usar json y email)
    response = client.post(
        "/auth/login",
        json={"email": "wrong_pass@example.com", "password": "WrongPassword!"}
    )

    assert response.status_code == 401
    # Opcional: verificar mensaje si lo deseas
    # assert response.json()["detail"] == "Incorrect email or password"

def test_login_non_existent_user(client: TestClient):
    # Login con usuario que no existe (CORREGIDO: usar json y email)
    response = client.post(
        "/auth/login",
        json={"email": "noexiste@example.com", "password": password_test}
    )
    
    assert response.status_code == 401