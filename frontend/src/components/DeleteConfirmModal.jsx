/**
 * Delete confirmation modal — asks user to confirm before deleting a note.
 *
 * Props:
 *   - note: the note to delete
 *   - onConfirm: callback to execute the deletion
 *   - onCancel: callback to close the modal
 *   - isDeleting: boolean to show loading state
 */
export default function DeleteConfirmModal({ note, onConfirm, onCancel, isDeleting }) {
  return (
    <div className="modal-overlay">
      <div className="modal modal-sm">
        <div className="modal-header">
          <h2>Delete Note</h2>
          <button onClick={onCancel} className="btn-icon" title="Close" disabled={isDeleting}>
            ✕
          </button>
        </div>

        <div className="modal-body">
          <p>
            Are you sure you want to delete <strong>"{note.title}"</strong>?
          </p>
          <p className="text-muted">This action cannot be undone.</p>
        </div>

        <div className="form-actions">
          <button
            onClick={onCancel}
            className="btn btn-secondary"
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            onClick={() => onConfirm(note.id)}
            className="btn btn-danger"
            disabled={isDeleting}
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
