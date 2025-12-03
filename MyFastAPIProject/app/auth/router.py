from datetime import timedelta
import logging
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from app.core.database import get_db
from app.users import crud
from app.core import security
from app.core.config import settings
from app.auth import schemas

# Configurar logging para debugging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

router = APIRouter()

@router.post("/login", response_model=schemas.Token)
def login_for_access_token(
    user_login: schemas.UserLogin,
    db: Session = Depends(get_db)
):
    try:
        logger.info(f"Attempting login for email: {user_login.email}")
        
        # 1. Buscar usuario en la base de datos
        user = crud.get_user_by_email(db, email=user_login.email)
        logger.info(f"User found: {user is not None}")
        
        # 2. Validar que el usuario existe
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        # 3. Validar la contraseña
        if not security.verify_password(user_login.password, user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        # 4. Crear Token
        logger.info("Creating access token...")
        access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        
        access_token = security.create_access_token(
            data={"sub": user.email}, 
            expires_delta=access_token_expires
        )
        
        logger.info("Login successful")
        return {
            "access_token": access_token, 
            "token_type": "bearer"
        }
        
    except HTTPException:
        # Re-lanzamos las HTTPException para que FastAPI las maneje
        raise
        
    except SQLAlchemyError as db_error:
        logger.error(f"Database error: {str(db_error)}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database connection error. Please try again later."
        )
        
    except Exception as general_error:
        # TEMPORAL: Mostramos el error real para debugging
        logger.error(f"Unexpected error: {str(general_error)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"DEBUG: {str(general_error)}"  # TEMPORAL: Muestra el error real
        )
        