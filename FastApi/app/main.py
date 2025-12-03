from fastapi import FastAPI, HTTPException, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
import models as models
from database import engine, get_db

# Crea las tablas en la base de datos si no existen
models.Base.metadata.create_all(bind=engine)

app = FastAPI()

# --- Esquemas Pydantic (Validación de datos de entrada) ---
class UserCreate(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    id: int
    email: str

    class Config:
        orm_mode = True # Permite leer datos directamente del modelo SQLAlchemy

# --- Rutas ---

@app.post("/register", response_model=UserResponse)
def register_user(user: UserCreate, db: Session = Depends(get_db)):
    # 1. Verificar si el usuario ya existe
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="El email ya está registrado")

    # 2. Crear el nuevo usuario (NOTA: En un caso real, debes hashear la contraseña aquí)
    # Por simplicidad, aquí guardamos la contraseña tal cual, pero deberías usar bcrypt.
    fake_hashed_password = user.password + "notreallyhashed" 
    
    new_user = models.User(email=user.email, hashed_password=fake_hashed_password)
    
    # 3. Guardar en la base de datos
    db.add(new_user)
    db.commit()      # Confirma los cambios
    db.refresh(new_user) # Recarga el objeto con el ID generado por la BD
    
    return new_user