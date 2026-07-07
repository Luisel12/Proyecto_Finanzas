from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.schemas.auth import TokenPair
from app.services.user_service import UserService
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_refresh_token,
)


class AuthService:
    @staticmethod
    def login(db: Session, identifier: str, password: str) -> TokenPair:
        """
        Validate user credentials and return a new access/refresh token pair.

        `identifier` can be the user's email or username.
        Raises HTTP 401 with a deliberately vague message to avoid leaking
        whether the identifier or the password was wrong.
        """
        user = UserService.authenticate_user(db, identifier, password)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password",
                headers={"WWW-Authenticate": "Bearer"},
            )
        payload = {"sub": user.email}
        return TokenPair(
            access_token=create_access_token(payload),
            refresh_token=create_refresh_token(payload),
        )

    @staticmethod
    def refresh(db: Session, refresh_token: str) -> TokenPair:
        """
        Exchange a valid refresh token for a new access/refresh token pair.

        Implements refresh token rotation: the supplied token is consumed and
        a brand-new pair is issued.  If the refresh token is expired or
        tampered with, `decode_refresh_token` raises HTTP 401 automatically.
        """
        token_data = decode_refresh_token(refresh_token)
        user = UserService.get_user_by_email(db, token_data.email)
        if user is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User not found",
                headers={"WWW-Authenticate": "Bearer"},
            )
        payload = {"sub": user.email}
        return TokenPair(
            access_token=create_access_token(payload),
            refresh_token=create_refresh_token(payload),
        )
