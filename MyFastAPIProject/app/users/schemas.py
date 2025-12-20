from pydantic import BaseModel, field_validator, EmailStr
from uuid import UUID
import re
# Esquema para crear usuarios (Input)
class UserCreate(BaseModel):
    email: EmailStr # Usamos EmailStr para validar que sea un correo real
    password: str

    @field_validator('password')
    @classmethod
    def validate_password(cls, value):
        # Mínimo 8 caracteres, al menos una letra mayúscula, una letra minúscula, un número y un carácter especial
        pattern = re.compile(r'^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$')
        if not pattern.match(value):
            raise ValueError('La contraseña debe tener al menos 8 caracteres, incluyendo una letra mayúscula, una letra minúscula, un número y un carácter especial.')
        return value
          
# Esquema para responder datos (Output)
class UserResponse(BaseModel):
    id: UUID
    email: str

    class Config:
        from_attributes = True # Cambio para Pydantic V2 (antes orm_mode)

