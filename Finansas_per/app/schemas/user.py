from pydantic import BaseModel, EmailStr, field_validator
from pydantic import ConfigDict
from datetime import datetime
from typing import Optional
from uuid import UUID


# --- Token schemas (Token, TokenData) have moved to schemas/auth.py ---


class UserCreate(BaseModel):
    email: EmailStr
    username: str
    password: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None

    @field_validator("password")
    @classmethod
    def password_strength(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("La contraseña debe tener al menos 8 caracteres")
        if not any(c.isupper() for c in v):
            raise ValueError("La contraseña debe contener al menos una letra mayúscula")
        if not any(c.isdigit() for c in v):
            raise ValueError("La contraseña debe contener al menos un número")
        return v

    @field_validator("username")
    @classmethod
    def username_valid(cls, v: str) -> str:
        if len(v) < 3:
            raise ValueError("El nombre de usuario debe tener al menos 3 caracteres")
        if not v.replace("_", "").replace("-", "").isalnum():
            raise ValueError("El nombre de usuario solo puede contener letras, números, guiones y guiones bajos")
        return v

class UserUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name:  Optional[str] = None
    currency:   Optional[str] = None

    @field_validator('currency')
    @classmethod
    def currency_valid(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        allowed = {'PEN', 'USD', 'EUR', 'COP', 'MXN', 'CLP', 'ARS', 'BRL', 'BOB', 'CRC'}
        if v.upper() not in allowed:
            raise ValueError(f'Moneda no soportada. Opciones: {", ".join(sorted(allowed))}')
        return v.upper()


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    email: str
    username: str
    first_name: Optional[str]
    last_name: Optional[str]
    currency: str
    created_at: datetime

