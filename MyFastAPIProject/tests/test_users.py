from fastapi.testclient import TestClient

# Datos de prueba
valid_email = "test@example.com"
# Esta contraseña cumple con tu regex actual: Mayúscula, minúscula, número y especial
valid_password = "Password123!" 

def test_create_user_success(client: TestClient):
    response = client.post(
        "/users/register",
        json={"email": valid_email, "password": valid_password},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == valid_email
    assert "id" in data
    assert "password" not in data

def test_create_user_invalid_email(client: TestClient):
    response = client.post(
        "/users/register",
        json={"email": "correo-sin-arroba", "password": valid_password},
    )
    # Verifica que salga tu mensaje personalizado definido en main.py/core
    assert response.status_code == 422
    # CORRECCIÓN AQUÍ: Ajustar el texto esperado
    assert response.json()["detail"] == "El email no es válido" 

def test_create_user_weak_password(client: TestClient):
    # Caso 1: Sin mayúscula ni caracter especial
    response = client.post(
        "/users/register",
        json={"email": "test2@example.com", "password": "password123"},
    )
    assert response.status_code == 422
    # Verifica el mensaje de error de tu regex en schemas.py
    assert "La contraseña debe tener al menos 8 caracteres" in response.json()["detail"]

def test_create_user_short_password(client: TestClient):
    # Caso 2: Muy corta
    response = client.post(
        "/users/register",
        json={"email": "test3@example.com", "password": "Ab1!"},
    )
    assert response.status_code == 422
    assert "La contraseña debe tener al menos 8 caracteres" in response.json()["detail"]

def test_create_user_duplicate_email(client: TestClient):
    # 1. Creamos un usuario primero
    client.post(
        "/users/register",
        json={"email": valid_email, "password": valid_password},
    )
    # 2. Intentamos crear el mismo usuario otra vez
    response = client.post(
        "/users/register",
        json={"email": valid_email, "password": valid_password},
    )
    assert response.status_code == 400
    assert response.json()["detail"] == "Email already registered"

