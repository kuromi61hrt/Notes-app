/**
 * Note card component — displays a single note with edit/delete actions.
 */
export default function NoteCard({ note, onEdit, onDelete }) {
  // Format date for display
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="note-card">
      <div className="note-card-header">
        <h3 className="note-card-title">{note.title}</h3>
        <div className="note-card-actions">
          <button
            onClick={() => onEdit(note)}
            className="btn-icon"
            title="Edit note"
          >
            ✏️
          </button>
          <button
            onClick={() => onDelete(note)}
            className="btn-icon"
            title="Delete note"
          >
            🗑️
          </button>
        </div>
      </div>
      <p className="note-card-content">{note.content}</p>
      <div className="note-card-meta">
        <span>Created: {formatDate(note.created_at)}</span>
        {note.updated_at !== note.created_at && (
          <span> • Updated: {formatDate(note.updated_at)}</span>
        )}
      </div>
    </div>
  );
}
