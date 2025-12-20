from datetime import datetime, timedelta, timezone
from typing import Optional, Union, Any
from jose import jwt
from passlib.context import CryptContext
from app.core.config import settings

# 1. CORRECCIÓN DE ERROR: Usamos "bcrypt" en lugar de "argon2"
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    """Recibe texto plano y devuelve el hash encriptado"""
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Compara una contraseña plana con el hash guardado"""
    return pwd_context.verify(plain_password, hashed_password)

# 2. AGREGAR ID AL TOKEN: Modificamos la función para recibir user_id explícitamente
def create_access_token(subject: Union[str, Any], user_id: int, expires_delta: Optional[timedelta] = None) -> str:
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        # Asegúrate de tener ACCESS_TOKEN_EXPIRE_MINUTES en tu config, o usa un valor fijo como 15
        expire = datetime.now(timezone.utc) + timedelta(minutes=getattr(settings, "ACCESS_TOKEN_EXPIRE_MINUTES", 15))
    
    to_encode = {
        "exp": expire,
        "sub": str(subject),
        "id": user_id  # <--- AQUÍ GUARDAMOS EL ID EN EL TOKEN
    }
    
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt
