from pydantic import BaseModel, EmailStr
from uuid import UUID

# Esquema para crear usuarios (Input)
class UserCreate(BaseModel):
    email: EmailStr # Usamos EmailStr para validar que sea un correo real
    password: str

# Esquema para responder datos (Output)
class UserResponse(BaseModel):
    id: UUID  # Cambiamos int por UUID
    email: EmailStr

    # Esta configuración permite a Pydantic leer los datos 
    # directamente del objeto de SQLAlchemy (models.User)
    class Config:
        orm_mode = True