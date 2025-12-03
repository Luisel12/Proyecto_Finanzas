from sqlalchemy import Column, Integer, String
from database import Base

class User(Base):
    __tablename__ = "users" # Nombre de la tabla en PostgreSQL

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True) # unique=True evita correos duplicados
    hashed_password = Column(String) # Guardamos la contraseña encriptada, nunca en texto plano