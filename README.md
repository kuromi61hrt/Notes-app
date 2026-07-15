# NoteApp — Full-Stack Note Taking Application

A simple, clean CRUD note-taking application built with **React + Vite** (frontend) and **Python FastAPI** (backend) backed by **PostgreSQL**.

---

## Features

- User registration & login with JWT authentication
- Create, view, edit, and delete personal notes
- Search notes by title or content (debounced, case-insensitive)
- Sort notes by newest or oldest
- Responsive, clean UI
- Input validation on both frontend and backend
- Password hashing with bcrypt (Passlib)

---

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React 18, Vite, React Router, Axios |
| Backend  | Python FastAPI                      |
| Database | PostgreSQL                          |
| ORM      | SQLAlchemy                          |
| Auth     | JWT (python-jose), Passlib (bcrypt) |

---

## Project Structure

```
Agentic AI/
├── README.md
├── backend/
│   ├── requirements.txt
│   ├── .env.example
│   └── app/
│       ├── __init__.py
│       ├── main.py              # FastAPI entry point + CORS
│       ├── config.py            # Settings (DB URL, JWT secret)
│       ├── database.py          # SQLAlchemy engine + session
│       ├── models.py            # User & Note ORM models
│       ├── schemas.py           # Pydantic request/response schemas
│       ├── auth.py              # Password hashing + JWT utils
│       ├── dependencies.py      # get_current_user dependency
│       └── routers/
│           ├── auth_router.py   # POST /register, POST /login
│           └── notes_router.py  # GET/POST/PUT/DELETE /notes
│
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx              # Routes + AuthProvider
        ├── api/axios.js         # Axios instance + JWT interceptor
        ├── context/AuthContext.jsx
        ├── hooks/useNotes.js     # Custom hook for notes CRUD
        ├── pages/
        │   ├── LoginPage.jsx
        │   ├── RegisterPage.jsx
        │   └── Dashboard.jsx
        ├── components/
        │   ├── Navbar.jsx
        │   ├── NoteCard.jsx
        │   ├── NoteForm.jsx      # Create & Edit (reusable)
        │   ├── DeleteConfirmModal.jsx
        │   ├── SearchBar.jsx
        │   └── SortSelector.jsx
        └── styles/
            └── index.css
```

---

## Prerequisites

- **Python 3.11+**
- **Node.js 18+** and npm
- **PostgreSQL** (running locally)

---

## Setup Instructions

### 1. Clone / Navigate to the project

All commands are run from the `Agentic AI/` root directory.

### 2. PostgreSQL — Create the database

Open your PostgreSQL client (e.g. `psql`) and run:

```sql
CREATE DATABASE notes_app;
```

The default connection string is:
```
postgresql://postgres:postgres@localhost:5432/notes_app
```

If your PostgreSQL username, password, or port differs, update the `DATABASE_URL` in the `.env` file (see step 3).

### 3. Backend Setup

```bash
# Navigate to backend
cd backend

# (Optional) Create and activate a virtual environment
python -m venv venv
venv\Scripts\activate    # Windows
# source venv/bin/activate   # macOS / Linux

# Install dependencies
pip install -r requirements.txt

# Create .env from the example
copy .env.example .env    # Windows
# cp .env.example .env     # macOS / Linux

# Edit .env if your PostgreSQL credentials differ
# DATABASE_URL=postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/notes_app

# Start the FastAPI server
uvicorn app.main:app --reload --port 8000
```

The API will be running at **http://localhost:8000**

- Interactive API docs: http://localhost:8000/docs
- Health check: http://localhost:8000/

### 4. Frontend Setup

Open a **new terminal** and run:

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start the Vite dev server
npm run dev
```

The frontend will be running at **http://localhost:5173**

### 5. Open the Application

Visit **http://localhost:5173** in your browser.

1. Click "Don't have an account? Register" to create your account
2. Log in with your credentials
3. Start creating notes!

---

## API Endpoints

| Method | Endpoint      | Auth | Description                       |
|--------|---------------|------|-----------------------------------|
| POST   | `/register`   | No   | Register a new user               |
| POST   | `/login`      | No   | Login, returns JWT token          |
| GET    | `/notes`      | Yes  | List notes (search & sort params) |
| POST   | `/notes`      | Yes  | Create a new note                 |
| PUT    | `/notes/{id}` | Yes  | Update an existing note           |
| DELETE | `/notes/{id}` | Yes  | Delete a note                     |

### Query Parameters for `GET /notes`

| Param    | Values              | Default  | Description                          |
|----------|---------------------|----------|--------------------------------------|
| `search` | any string          | `null`   | Searches title and content (ILIKE)   |
| `sort`   | `newest` / `oldest` | `newest` | Sort by creation date                |

---

## Environment Variables

Copy `backend/.env.example` to `backend/.env` and configure:

| Variable                     | Default                                                    | Description              |
|------------------------------|------------------------------------------------------------|--------------------------|
| `DATABASE_URL`               | `postgresql://postgres:postgres@localhost:5432/notes_app` | PostgreSQL connection    |
| `SECRET_KEY`                 | `change-me-to-a-random-secret-key`                         | JWT signing secret       |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `60`                                                       | Token expiry in minutes  |

---

## License

MIT — free to use and modify.
