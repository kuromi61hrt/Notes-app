/**
 * Dashboard — main page after login.
 * Orchestrates search, sort, note listing, creation, editing, and deletion.
 */
import { useState, useEffect, useCallback } from "react";
import Navbar from "../components/Navbar";
import SearchBar from "../components/SearchBar";
import SortSelector from "../components/SortSelector";
import NoteCard from "../components/NoteCard";
import NoteForm from "../components/NoteForm";
import DeleteConfirmModal from "../components/DeleteConfirmModal";
import { useNotes } from "../hooks/useNotes";

export default function Dashboard() {
  const { notes, isLoading, error, fetchNotes, createNote, updateNote, deleteNote } =
    useNotes();

  // ── Local state ──────────────────────────────────────────────────────
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [showForm, setShowForm] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // ── Load notes on mount and when search/sort changes ─────────────────
  useEffect(() => {
    fetchNotes(search, sort);
  }, [fetchNotes, search, sort]);

  // ── Handlers ─────────────────────────────────────────────────────────
  const handleSearch = useCallback((value) => {
    setSearch(value);
  }, []);

  const handleSortChange = useCallback((value) => {
    setSort(value);
  }, []);

  const handleCreate = () => {
    setEditingNote(null);
    setShowForm(true);
  };

  const handleEdit = (note) => {
    setEditingNote(note);
    setShowForm(true);
  };

  const handleFormSubmit = async (title, content) => {
    if (editingNote) {
      await updateNote(editingNote.id, title, content);
    } else {
      await createNote(title, content);
    }
    setShowForm(false);
    setEditingNote(null);
  };

  const handleDeleteClick = (note) => {
    setDeleteTarget(note);
  };

  const handleDeleteConfirm = async (noteId) => {
    setIsDeleting(true);
    try {
      await deleteNote(noteId);
      setDeleteTarget(null);
    } catch {
      // error handled by hook
    } finally {
      setIsDeleting(false);
    }
  };

  // ── Render ───────────────────────────────────────────────────────────
  return (
    <div className="dashboard">
      <Navbar />

      <main className="dashboard-main">
        {/* Header row with search, sort, and new note button */}
        <div className="dashboard-header">
          <h1>My Notes</h1>
          <button onClick={handleCreate} className="btn btn-primary">
            + New Note
          </button>
        </div>

        <div className="dashboard-controls">
          <SearchBar onSearch={handleSearch} />
          <SortSelector value={sort} onChange={handleSortChange} />
        </div>

        {/* Error banner */}
        {error && <div className="alert alert-error">{error}</div>}

        {/* Loading state */}
        {isLoading && notes.length === 0 && (
          <div className="dashboard-empty">
            <p>Loading notes...</p>
          </div>
        )}

        {/* Empty state */}
        {!isLoading && notes.length === 0 && (
          <div className="dashboard-empty">
            <div className="empty-icon">📋</div>
            <p>
              {search
                ? "No notes match your search."
                : "No notes yet. Create your first note!"}
            </p>
            {!search && (
              <button onClick={handleCreate} className="btn btn-primary">
                + Create Note
              </button>
            )}
          </div>
        )}

        {/* Notes grid */}
        <div className="notes-grid">
          {notes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              onEdit={handleEdit}
              onDelete={handleDeleteClick}
            />
          ))}
        </div>
      </main>

      {/* Note form modal (create / edit) */}
      {showForm && (
        <NoteForm
          note={editingNote}
          onSubmit={handleFormSubmit}
          onCancel={() => {
            setShowForm(false);
            setEditingNote(null);
          }}
        />
      )}

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <DeleteConfirmModal
          note={deleteTarget}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTarget(null)}
          isDeleting={isDeleting}
        />
      )}
    </div>
  );
}
