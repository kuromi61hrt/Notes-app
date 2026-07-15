# Note Taking Application — Architecture & Implementation Plan

## 1. Project Structure

```
Agentic AI/
├── README.md
├── backend/
│   ├── requirements.txt
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                  # FastAPI entry point + CORS
│   │   ├── config.py                # DB URL, JWT secret, app settings
│   │   ├── database.py              # SQLAlchemy engine, session management
│   │   ├── models.py                # SQLAlchemy ORM models (User, Note)
│   │   ├── schemas.py               # Pydantic request/response schemas
│   │   ├── auth.py                  # JWT creation/verification, password hashing
│   │   ├── routers/
│   │   │   ├── __init__.py
│   │   │   ├── auth_router.py       # POST /register, POST /login
│   │   │   └── notes_router.py      # GET/POST/PUT/DELETE /notes
│   │   └── dependencies.py          # get_db, get_current_user dependencies
│   └── .env.example                 # Template for environment variables
│
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    ├── public/
    └── src/
        ├── main.jsx                 # React entry point
        ├── App.jsx                  # Route definitions
        ├── api/
        │   └── axios.js             # Axios instance with interceptors
        ├── context/
        │   └── AuthContext.jsx       # Auth state provider (user, login, logout)
        ├── hooks/
        │   └── useNotes.js          # Custom hook for notes CRUD + search + sort
        ├── pages/
        │   ├── LoginPage.jsx
        │   ├── RegisterPage.jsx
        │   └── Dashboard.jsx
        ├── components/
        │   ├── Navbar.jsx
        │   ├── NoteCard.jsx
        │   ├── NoteForm.jsx         # Create + Edit (reused)
        │   ├── DeleteConfirmModal.jsx
        │   ├── SearchBar.jsx
        │   └── SortSelector.jsx
        └── styles/
            └── index.css            # Global + responsive styles
```

## 2. Architecture Diagram

```mermaid
graph TD
    subgraph Browser
        R[React + Vite SPA]
    end

    subgraph Frontend
        A[App.jsx - React Router]
        LP[LoginPage]
        RP[RegisterPage]
        DB[Dashboard]
        NF[NoteForm - Create/Edit]
        DCM[DeleteConfirmModal]
        SB[SearchBar]
        SS[SortSelector]
        AX[Axios API Layer]
        AC[AuthContext]
    end

    subgraph Backend
        F[FastAPI Server - main.py]
        CORS[CORS Middleware]
        AR[Auth Router]
        NR[Notes Router]
        DEP[dependencies.py - JWT Guard]
        SCH[Pydantic Schemas]
        MD[SQLAlchemy Models]
        AUTH_UTIL[Auth Utils - JWT + Bcrypt]
    end

    subgraph Database
        PG[PostgreSQL]
        UT[Users Table]
        NT[Notes Table]
    end

    A --> LP
    A --> RP
    A --> DB
    DB --> NF
    DB --> DCM
    DB --> SB
    DB --> SS
    R --> AX --> F
    F --> CORS
    F --> AR --> AUTH_UTIL --> MD --> PG
    F --> NR --> DEP --> AUTH_UTIL
    NR --> MD --> PG
    AR --> SCH
    NR --> SCH
    PG --> UT
    PG --> NT
```

## 3. Data Flow — Login & Authenticated Request

```mermaid
sequenceDiagram
    actor User
    participant React as React SPA
    participant Axios as Axios API Layer
    participant FastAPI as FastAPI Backend
    participant DB as PostgreSQL

    Note over User,DB: User Login Flow
    User->>React: Fill login form, submit
    React->>Axios: POST /login {username, password}
    Axios->>FastAPI: POST /login
    FastAPI->>DB: Query users by username
    DB-->>FastAPI: User row (with password_hash)
    FastAPI->>FastAPI: Verify password with Passlib
    FastAPI-->>Axios: {access_token, token_type: "bearer"}
    Axios->>Axios: Store token in localStorage
    React->>React: Set auth state (logged in)

    Note over User,DB: Authenticated Notes Request
    User->>React: View Dashboard
    React->>Axios: GET /notes?search=&sort=newest
    Axios->>FastAPI: GET /notes (Authorization: Bearer token)
    FastAPI->>FastAPI: Decode JWT, extract user_id
    FastAPI->>DB: SELECT notes WHERE owner_id = user_id
    DB-->>FastAPI: [Note rows]
    FastAPI-->>Axios: [{id, title, content, created_at, updated_at}]
    Axios-->>React: JSON response
    React->>React: Render note cards
```

## 4. Database Schema

### Users Table
| Column | Type | Constraints |
|---|---|---|
| id | Integer | PRIMARY KEY, auto-increment |
| username | String(50) | UNIQUE, NOT NULL |
| email | String(120) | UNIQUE, NOT NULL |
| password_hash | String(255) | NOT NULL |
| created_at | DateTime | default=utcnow |

### Notes Table
| Column | Type | Constraints |
|---|---|---|
| id | Integer | PRIMARY KEY, auto-increment |
| title | String(200) | NOT NULL |
| content | Text | NOT NULL |
| created_at | DateTime | default=utcnow |
| updated_at | DateTime | default=utcnow, onupdate=utcnow |
| owner_id | Integer | FOREIGN KEY → users.id, NOT NULL |

### Relationships
- **User → Notes**: One-to-Many (`User.notes = relationship("Note", back_populates="owner")`)
- **Note → User**: Many-to-One (`Note.owner = relationship("User", back_populates="notes")`)

## 5. API Endpoint Details

| Method | Path | Auth | Request Body | Response | Description |
|---|---|---|---|---|---|
| POST | `/register` | No | `{username, email, password}` | `{id, username, email, created_at}` | Register new user. Validates uniqueness of username/email. Hashes password with Passlib bcrypt. |
| POST | `/login` | No | `{username, password}` | `{access_token, token_type}` | Authenticate user, return JWT. Token payload: `{sub: user_id, exp: ...}`. |
| GET | `/notes` | Yes | Query params: `?search=&sort=newest\|oldest` | `[{id, title, content, created_at, updated_at}]` | List authenticated user's notes. `search` filters by title OR content (ILIKE). `sort` orders by `created_at`. Default: newest first. |
| POST | `/notes` | Yes | `{title, content}` | `{id, title, content, created_at, updated_at}` | Create a new note for the authenticated user. |
| PUT | `/notes/{id}` | Yes | `{title, content}` | `{id, title, content, created_at, updated_at}` | Update an existing note. Returns 404 if not found or not owned by user. |
| DELETE | `/notes/{id}` | Yes | — | `{detail: "Note deleted"}` | Delete a note. Returns 404 if not found or not owned by user. |

## 6. Frontend Component Tree & State Management

### Route Map
```
/            → Redirect to /dashboard (if logged in) or /login
/login       → LoginPage (public)
/register    → RegisterPage (public)
/dashboard   → Dashboard (protected)
```

### AuthContext — `context/AuthContext.jsx`
- **State**: `user` (object or null), `token` (string or null), `isLoading` (bool)
- **Actions**: `login(credentials)`, `register(credentials)`, `logout()`
- On mount, reads token from `localStorage`, validates with `GET /notes` (or a `/me` endpoint), sets user.
- Wraps the entire app. Protected routes redirect to `/login` if no token.

### Dashboard State — `pages/Dashboard.jsx`
- **State**: `notes (array)`, `search (string)`, `sort (newest | oldest)`, `showForm (bool)`, `editingNote (object | null)`, `deleteTarget (object | null)`
- **Flow**:
  1. On mount, call `GET /notes?search=&sort=newest`
  2. SearchBar onChange → debounce → re-fetch with search param
  3. SortSelector onChange → re-fetch with sort param
  4. "New Note" button → `showForm = true`, `editingNote = null`
  5. Click edit on NoteCard → `showForm = true`, `editingNote = note`
  6. NoteForm onSubmit → POST (create) or PUT (update) → close form, refresh list
  7. Click delete → `deleteTarget = note` → show modal
  8. Confirm delete → DELETE → close modal, refresh list

### Axios Interceptor — `api/axios.js`
- Base URL: `http://localhost:8000`
- Request interceptor: Attach `Authorization: Bearer <token>` from localStorage
- Response interceptor: On 401, clear token and redirect to `/login`

## 7. Key Design Decisions

| Decision | Rationale |
|---|---|
| **Passlib bcrypt** for hashing | De facto standard for FastAPI; simple `hash()` and `verify()` API |
| **python-jose** for JWT | Lightweight, well-maintained, works seamlessly with FastAPI |
| **Pydantic schemas** for validation | FastAPI-native; automatic OpenAPI docs; clean separation from ORM models |
| **Debounced search** (300ms) | Prevents excessive API calls while typing in the search bar |
| **Single CSS file** (`index.css`) | Simple app — no need for CSS modules or styled-components. Keeps it beginner-friendly. |
| **Concurrent DB check** for SQLite fallback | The app uses PostgreSQL, but the config pattern allows easy switching |
| **Context API** (no Redux) | App state is simple enough; Redux would be overkill |

## 8. Dependencies

### Backend (`requirements.txt`)
```
fastapi==0.115.6
uvicorn[standard]==0.34.0
sqlalchemy==2.0.36
psycopg2-binary==2.9.10
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
python-dotenv==1.0.1
pydantic[email]==2.10.3
```

### Frontend (`package.json` dependencies)
```json
{
  "react": "^18.3.1",
  "react-dom": "^18.3.1",
  "react-router-dom": "^6.28.0",
  "axios": "^1.7.9"
}
```

Dev: `vite`, `@vitejs/plugin-react`

## 9. Validation Rules

| Field | Rule |
|---|---|
| username | Required, 3-50 chars, alphanumeric + underscores, must be unique |
| email | Required, valid email format, must be unique |
| password | Required, minimum 6 characters |
| title | Required, 1-200 characters |
| content | Required, minimum 1 character |

## 10. Implementation Order

1. **Backend foundation**: `config.py`, `database.py`, `models.py`
2. **Backend auth**: `auth.py`, `schemas.py` (auth parts), `dependencies.py`, `auth_router.py`
3. **Backend notes**: `schemas.py` (notes parts), `notes_router.py`, wire into `main.py`
4. **Frontend foundation**: Vite scaffold, `axios.js`, `AuthContext.jsx`, `App.jsx` with routes
5. **Frontend auth pages**: `LoginPage.jsx`, `RegisterPage.jsx`
6. **Frontend dashboard**: `Dashboard.jsx`, `NoteCard.jsx`, `SearchBar.jsx`, `SortSelector.jsx`
7. **Frontend CRUD**: `NoteForm.jsx`, `DeleteConfirmModal.jsx`
8. **Styling**: `index.css` — responsive, clean, minimal
9. **README**: Setup instructions, environment variables, run commands
