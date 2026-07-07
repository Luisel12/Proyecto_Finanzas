"""
Configuración compartida para todos los tests.

Usa una BD en memoria (SQLite) para que los tests corran sin PostgreSQL.
Cada test recibe una BD limpia gracias al fixture de sesión con rollback.
"""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database.connection import Base, get_db
from app.main import app
from app.core.limiter import limiter

# Deshabilitar rate limiting en tests para no bloquear peticiones de prueba
limiter.enabled = False


@pytest.fixture(autouse=True)
def reset_limiter():
    """Resetea el storage del limiter antes de cada test."""
    limiter.reset()
    yield

# BD SQLite en memoria — solo para tests, no toca la BD real
SQLITE_URL = "sqlite:///:memory:"

engine_test = create_engine(
    SQLITE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
SessionTest = sessionmaker(autocommit=False, autoflush=False, bind=engine_test)


@pytest.fixture(scope="session", autouse=True)
def create_tables():
    """Crea todas las tablas al inicio de la sesión de tests."""
    Base.metadata.create_all(bind=engine_test)
    yield
    Base.metadata.drop_all(bind=engine_test)


@pytest.fixture()
def db():
    """Sesión de BD aislada por test — hace rollback al terminar."""
    connection = engine_test.connect()
    transaction = connection.begin()
    session = SessionTest(bind=connection)
    yield session
    session.close()
    transaction.rollback()
    connection.close()


@pytest.fixture()
def client(db):
    """TestClient con la BD de test inyectada."""
    def override_get_db():
        yield db

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app, raise_server_exceptions=False) as c:
        yield c
    app.dependency_overrides.clear()


# ---------- datos de prueba reutilizables ----------

VALID_USER = {
    "email": "test@example.com",
    "username": "testuser",
    "password": "Password1",
    "first_name": "Test",
    "last_name": "User",
}
