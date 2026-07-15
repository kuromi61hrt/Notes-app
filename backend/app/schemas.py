"""
Pydantic schemas for request validation and response serialization.
Separates API contracts from ORM models.
"""
from pydantic import BaseModel, Field, EmailStr
from datetime import datetime
from typing import Optional


# ─── Auth Schemas ────────────────────────────────────────────────────────────

class UserRegister(BaseModel):
    """Schema for the POST /register request body."""
    username: str = Field(
        ..., min_length=3, max_length=50,
        pattern=r"^[a-zA-Z0-9_]+$",
        description="Username must be 3-50 chars, alphanumeric or underscores only."
    )
    email: EmailStr  # Built-in email validation
    password: str = Field(..., min_length=6, description="Password (min 6 chars)")


class UserLogin(BaseModel):
    """Schema for the POST /login request body."""
    username: str  # Can be username or email — we check both
    password: str


class UserResponse(BaseModel):
    """Public user data returned after registration (no password hash!)."""
    id: int
    username: str
    email: str
    created_at: datetime

    class Config:
        from_attributes = True  # Enables ORM model → Pydantic conversion


class TokenResponse(BaseModel):
    """JWT token returned after successful login."""
    access_token: str
    token_type: str = "bearer"


# ─── Note Schemas ────────────────────────────────────────────────────────────

class NoteCreate(BaseModel):
    """Schema for creating a new note."""
    title: str = Field(..., min_length=1, max_length=200)
    content: str = Field(..., min_length=1)


class NoteUpdate(BaseModel):
    """Schema for updating an existing note."""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    content: Optional[str] = Field(None, min_length=1)


class NoteResponse(BaseModel):
    """Schema returned when reading notes."""
    id: int
    title: str
    content: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
