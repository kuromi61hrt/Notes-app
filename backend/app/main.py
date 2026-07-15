"""
FastAPI application entry point.
Creates the app, registers routers, configures CORS, and creates DB tables on startup.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .routers import auth_router, notes_router

# Create all tables on startup (idempotent — won't drop existing data)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Note Taking API",
    description="A simple REST API for a note-taking application.",
    version="1.0.0",
)

# CORS — allow the React dev server (Vite) to call the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth_router.router)
app.include_router(notes_router.router)


@app.get("/")
def root():
    """Health-check endpoint."""
    return {"message": "Note Taking API is running"}
