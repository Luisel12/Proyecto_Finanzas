from datetime import datetime, timedelta, timezone
from typing import Literal, Optional

from jose import JWTError, jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.core.config import settings
from app.database.connection import get_db
from app.schemas.auth import TokenData

# Tells FastAPI / Swagger UI where to send credentials to obtain a token.
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

# Claim key used inside every JWT to distinguish access from refresh tokens.
_TOKEN_TYPE_CLAIM = "token_type"


# ---------------------------------------------------------------------------
# Internal helpers
# ---------------------------------------------------------------------------

def _create_token(
    data: dict,
    token_type: Literal["access", "refresh"],
    expires_delta: timedelta,
) -> str:
    """
    Sign a JWT with a type claim and an expiry timestamp.

    The `token_type` claim prevents a refresh token from being accepted
    where an access token is expected and vice-versa.
    """
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + expires_delta
    to_encode.update({"exp": expire, _TOKEN_TYPE_CLAIM: token_type})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def _decode_token(token: str, expected_type: Literal["access", "refresh"]) -> TokenData:
    """
    Decode a JWT and validate its type claim.

    Raises HTTP 401 for expired, malformed, or wrong-type tokens so callers
    never need to handle raw JWTError.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        email: str = payload.get("sub")
        token_type: str = payload.get(_TOKEN_TYPE_CLAIM)
        if email is None or token_type != expected_type:
            raise credentials_exception
        return TokenData(email=email, token_type=token_type)
    except JWTError:
        raise credentials_exception


# ---------------------------------------------------------------------------
# Public token factories
# ---------------------------------------------------------------------------

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """
    Create a short-lived JWT access token.

    Default lifetime is controlled by ACCESS_TOKEN_EXPIRE_MINUTES in settings.
    """
    return _create_token(
        data,
        token_type="access",
        expires_delta=expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES),
    )


def create_refresh_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """
    Create a long-lived JWT refresh token.

    Default lifetime is controlled by REFRESH_TOKEN_EXPIRE_DAYS in settings.
    Refresh tokens carry a `token_type: refresh` claim so they cannot be
    used in place of an access token.
    """
    return _create_token(
        data,
        token_type="refresh",
        expires_delta=expires_delta or timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
    )


# ---------------------------------------------------------------------------
# Public token decoders
# ---------------------------------------------------------------------------

def decode_access_token(token: str) -> TokenData:
    """Validate and decode an access token. Raises HTTP 401 on failure."""
    return _decode_token(token, expected_type="access")


def decode_refresh_token(token: str) -> TokenData:
    """Validate and decode a refresh token. Raises HTTP 401 on failure."""
    return _decode_token(token, expected_type="refresh")


# ---------------------------------------------------------------------------
# FastAPI dependency
# ---------------------------------------------------------------------------

def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
):
    """
    FastAPI dependency for protected routes.

    Extracts the Bearer token from the Authorization header, validates it as
    an access token, then fetches and returns the corresponding User ORM
    object.  Raises HTTP 401 if the token is invalid, expired, or the user
    no longer exists.

    Usage::

        @router.get("/me")
        def get_me(current_user: User = Depends(get_current_user)):
            return current_user
    """
    from app.services.user_service import UserService  # local import avoids circular dep

    token_data = decode_access_token(token)
    user = UserService.get_user_by_email(db, token_data.email)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user
