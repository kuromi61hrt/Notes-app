"""
Notes CRUD routes with search and sort support.
All endpoints require JWT authentication.
"""
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from ..database import get_db
from ..models import User, Note
from ..schemas import NoteCreate, NoteUpdate, NoteResponse
from ..dependencies import get_current_user

router = APIRouter(prefix="/notes", tags=["notes"])


@router.get("", response_model=List[NoteResponse])
def list_notes(
    search: Optional[str] = Query(None, description="Search by title or content"),
    sort: Optional[str] = Query(
        "newest", regex="^(newest|oldest)$",
        description="Sort order: 'newest' or 'oldest'"
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Get all notes belonging to the authenticated user.

    Supports:
      - search: filter notes whose title OR content contains the search term (case-insensitive)
      - sort: "newest" (default) or "oldest" by created_at
    """
    # Start with base query: only the current user's notes
    query = db.query(Note).filter(Note.owner_id == current_user.id)

    # Apply search filter if provided
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            (Note.title.ilike(search_term)) | (Note.content.ilike(search_term))
        )

    # Apply sort order
    if sort == "oldest":
        query = query.order_by(Note.created_at.asc())
    else:
        query = query.order_by(Note.created_at.desc())

    return query.all()


@router.post("", response_model=NoteResponse, status_code=status.HTTP_201_CREATED)
def create_note(
    note_data: NoteCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Create a new note for the authenticated user.
    """
    new_note = Note(
        title=note_data.title,
        content=note_data.content,
        owner_id=current_user.id,
    )
    db.add(new_note)
    db.commit()
    db.refresh(new_note)
    return new_note


@router.put("/{note_id}", response_model=NoteResponse)
def update_note(
    note_id: int,
    note_data: NoteUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Update an existing note. Only the owner can update.

    Partial updates are supported — only provide fields you want to change.
    """
    note = db.query(Note).filter(
        Note.id == note_id, Note.owner_id == current_user.id
    ).first()

    if not note:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Note not found",
        )

    # Update only the fields that were provided
    update_data = note_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(note, field, value)

    db.commit()
    db.refresh(note)
    return note


@router.delete("/{note_id}", status_code=status.HTTP_200_OK)
def delete_note(
    note_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Delete a note. Only the owner can delete.
    """
    note = db.query(Note).filter(
        Note.id == note_id, Note.owner_id == current_user.id
    ).first()

    if not note:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Note not found",
        )

    db.delete(note)
    db.commit()
    return {"detail": "Note deleted successfully"}
