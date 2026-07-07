from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.user import UserCreate, UserResponse, UserUpdate
from app.schemas.auth import TokenPair, RefreshTokenRequest
from app.services.user_service import UserService
from app.services.auth_service import AuthService
from app.core.security import get_current_user
from app.core.limiter import limiter

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register_user(user: UserCreate, db: Session = Depends(get_db)):
    """Register a new user account."""
    try:
        return UserService.create_user(db=db, user=user)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e)) from e


@router.post("/login", response_model=TokenPair)
@limiter.limit("5/minute")
def login(
    request: Request,
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    """
    Authenticate with email o username + password y recibe un par de tokens.

    Limitado a 5 intentos por minuto por IP para evitar fuerza bruta.
    """
    return AuthService.login(db, identifier=form_data.username, password=form_data.password)


@router.post("/refresh", response_model=TokenPair)
def refresh_token(
    body: RefreshTokenRequest,
    db: Session = Depends(get_db),
):
    """
    Intercambia un refresh token valido por un nuevo par de tokens.

    El token enviado queda invalidado (rotacion), guarda el nuevo refresh token.
    """
    return AuthService.refresh(db, refresh_token=body.refresh_token)


@router.get("/me", response_model=UserResponse)
def get_me(current_user=Depends(get_current_user)):
    """Retorna los datos del usuario autenticado. Requiere Bearer token."""
    return current_user


@router.patch("/me", response_model=UserResponse)
def update_me(
    data: UserUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Actualiza perfil del usuario autenticado (nombre, moneda)."""
    return UserService.update_profile(db, current_user, data)