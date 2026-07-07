# AGENT_CONTEXT.md — Finansas Personal API

> This file provides context for AI agents or new contributors working on this codebase.

---

## What This Project Does

**Finansas Personal** is a REST API for managing personal finances. It is built with FastAPI and exposes endpoints for user registration and authentication. The project is containerized with Docker and uses PostgreSQL as its database.

Current capabilities:
- User registration with duplicate email/username validation
- Password hashing before persistence
- Structured JSON responses via Pydantic schemas

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | FastAPI 0.135 |
| Language | Python 3.x |
| Database | PostgreSQL |
| ORM | SQLAlchemy 2.0 |
| Validation | Pydantic v2 + pydantic-settings |
| Password hashing | passlib with bcrypt |
| Server | Uvicorn |
| Containerization | Docker + Docker Compose |
| Config management | python-dotenv + `.env` file |

---

## Folder Structure

```
Finansas_per/
├── .env                        # Environment variables (never commit this)
├── .dockerignore
├── docker-compose.yml          # Defines app + postgres services
├── Dockerfile                  # Container build instructions
├── requirements.txt            # Python dependencies
└── app/
    ├── main.py                 # App entry point: creates tables, registers routers
    ├── core/
    │   └── config.py           # Settings class (reads from .env), exposes `settings`
    ├── database/
    │   └── connection.py       # SQLAlchemy engine, SessionLocal, Base, get_db()
    ├── models/
    │   └── user.py             # SQLAlchemy ORM model (maps to DB table)
    ├── routers/
    │   └── auth.py             # Route definitions, depends on services via Depends()
    ├── schemas/
    │   └── user.py             # Pydantic models for request input and response output
    ├── services/
    │   └── user_service.py     # Business logic: queries, hashing, validation
    └── utils/                  # (empty) Reserved for shared helpers
```

### Responsibility of Each Layer

- **`models/`** — Defines the database schema. One file per domain entity (e.g., `user.py`).
- **`schemas/`** — Pydantic models for data validation. Separate classes for input (`Create`, `Login`) and output (`Response`).
- **`services/`** — All business logic lives here. Routers never query the DB directly.
- **`routers/`** — Thin HTTP layer. Handles routing, status codes, and delegates to services.
- **`core/config.py`** — Single source of truth for configuration. Import `settings` from here.
- **`database/connection.py`** — DB engine and the `get_db` dependency. Import `Base` from here for all models.

---

## Coding Conventions

### Naming
- Files and folders: `snake_case` (e.g., `user_service.py`, `auth.py`)
- Classes: `PascalCase` (e.g., `UserService`, `UserCreate`)
- Functions and variables: `snake_case` (e.g., `hash_password`, `get_user_by_email`)
- Pydantic schema classes use the entity name + purpose suffix:
  - `UserCreate` — input for creation
  - `UserLogin` — input for login
  - `UserResponse` — output/response shape

### Structure Rules
- One domain entity per file across all layers (model, schema, service, router).
- Services are implemented as classes with `@staticmethod` methods — no instance state.
- Routers must not contain business logic or direct DB queries; always delegate to a service.
- All DB models must inherit from `Base` imported from `app.database.connection`.
- All settings must be accessed via `from app.core.config import settings`.

---

## How Authentication Works

### Registration Flow (`POST /auth/register`)

1. Client sends `UserCreate` body: `email`, `username`, `password`, `first_name`, `last_name`.
2. Router calls `UserService.create_user(db, user)`.
3. Service checks for duplicate `email` and `username` in the DB — raises `HTTP 400` if found.
4. Password is hashed with bcrypt via `passlib`: `pwd_context.hash(password)`.
5. A `User` ORM object is created and committed to PostgreSQL.
6. The saved user is returned as a `UserResponse` (password never included).

### Password Security
- Passwords are hashed with **bcrypt** using `passlib.context.CryptContext`.
- `UserService.verify_password(plain, hashed)` is available for login (not yet wired to a route).
- The raw password is **never** stored or returned.

### What Is Not Yet Implemented
- Login endpoint (`POST /auth/login`) — `UserLogin` schema exists but no route yet.
- JWT token issuance and validation.
- Protected routes using `Depends()` with a token guard.

---

## How to Safely Add New Features

### Adding a New Domain (e.g., `Transaction`)

Follow this order to keep the layers clean:

1. **Model** — Create `app/models/transaction.py` with a SQLAlchemy class inheriting `Base`.
2. **Register model** — Import it in `app/main.py` so `Base.metadata.create_all()` picks it up.
3. **Schema** — Create `app/schemas/transaction.py` with `TransactionCreate` and `TransactionResponse`.
4. **Service** — Create `app/services/transaction_service.py` with a `TransactionService` class containing `@staticmethod` methods.
5. **Router** — Create `app/routers/transaction.py`, define an `APIRouter`, and include it in `app/main.py` via `app.include_router(...)`.

### Adding a New Endpoint to an Existing Router

1. Add the route function to the relevant file in `app/routers/`.
2. Add any new business logic to the corresponding service in `app/services/`.
3. Add or reuse schemas from `app/schemas/` — never use raw dicts as response types.

### Environment Variables

All new config values must:
1. Be added to `.env` (and documented in `README.md`).
2. Be declared as a typed field in `Settings` in `app/core/config.py`.
3. Be accessed via `settings.<FIELD_NAME>` — never call `os.getenv()` directly in route or service code.

---

## Common Patterns

### DB Session Dependency Injection
```python
from app.database.connection import get_db
from sqlalchemy.orm import Session
from fastapi import Depends

@router.post("/example")
def example_route(db: Session = Depends(get_db)):
    ...
```
`get_db()` opens a session, yields it, and always closes it — even on errors.

### Service with Static Methods
```python
class SomeService:
    @staticmethod
    def do_something(db: Session, data: SomeCreate):
        ...
```
No constructor needed. All methods receive `db` as the first parameter.

### Raising HTTP Errors from a Service
```python
from fastapi import HTTPException, status

raise HTTPException(
    status_code=status.HTTP_400_BAD_REQUEST,
    detail="Descriptive error message"
)
```
Services raise `HTTPException` directly; routers re-raise them and catch generic `Exception` for 500s.

### Pydantic Response Shape
```python
class SomeResponse(BaseModel):
    id: int
    field: str

    class Config:
        from_attributes = True  # Required for SQLAlchemy model → Pydantic conversion
```
`from_attributes = True` is mandatory on any schema that is built from a SQLAlchemy ORM object.

### Router Registration in `main.py`
```python
from app.routers import some_router

app.include_router(some_router.router)
```
