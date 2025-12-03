from sqlalchemy.orm import Session
from app.users import models
from app.users import schemas
from app.core.security import hash_password # Importamos nuestra utilidad

def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()

def create_user(db: Session, user: schemas.UserCreate):
    # 1. Hasheamos la contraseña REALMENTE
    hashed_pwd = hash_password(user.password)
    
    # 2. Creamos el usuario con la contraseña encriptada
    # Nota: No pasamos 'id', SQLAlchemy lo generará automáticamente con uuid.uuid4
    db_user = models.User(email=user.email, hashed_password=hashed_pwd)
    
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user