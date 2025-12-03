from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.users import schemas
from app.users import crud
from app.core.database import get_db

router = APIRouter()

@router.post("/register", response_model=schemas.UserResponse)
def register_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    # 1. Validar si existe
    db_user = crud.get_user_by_email(db, email=user.email)
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # 2. Crear usuario
    return crud.create_user(db=db, user=user)