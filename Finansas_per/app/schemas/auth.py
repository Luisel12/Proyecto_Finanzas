from pydantic import BaseModel
from typing import Optional


class TokenPair(BaseModel):
    """Returned on successful login or token refresh — contains both tokens."""

    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    """Internal representation of a decoded JWT payload."""

    email: Optional[str] = None
    token_type: Optional[str] = None


class RefreshTokenRequest(BaseModel):
    """Request body for POST /auth/refresh."""

    refresh_token: str
