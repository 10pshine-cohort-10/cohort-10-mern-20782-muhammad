import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useNotes from '../hooks/useNotes';
import Navbar from '../components/Navbar';
import NoteCard from '../components/NoteCard';
import ConfirmDialog from '../components/ConfirmDialog';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { notes, status, error, deleteError, deletingId, loadNotes, removeNote } = useNotes();
  const [noteToDelete, setNoteToDelete] = useState(null);

  const firstName = user?.name?.split(' ')[0] || 'there';

  function openNewNote() {
    navigate('/notes/new');
  }

  function confirmDelete() {
    removeNote(noteToDelete.id);
    setNoteToDelete(null);
  }

  return (
    <div className="page">
      <Navbar />

      <main className="dashboard">
        <div className="dashboard-head">
          <div>
            <h1>Welcome back, {firstName}</h1>
            {status === 'ready' && (
              <p className="dashboard-count">
                {notes.length} {notes.length === 1 ? 'note' : 'notes'}
              </p>
            )}
          </div>
          <button type="button" className="btn btn-primary" onClick={openNewNote}>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
            New note
          </button>
        </div>

        {deleteError && (
          <div className="alert" role="alert">
            {deleteError}
          </div>
        )}

        {status === 'loading' && (
          <div className="notes-grid" role="status" aria-label="Loading your notes">
            {[0, 1, 2].map((index) => (
              <div key={index} className="skeleton" />
            ))}
          </div>
        )}

        {status === 'error' && (
          <div className="empty-state">
            <h2>Could not load your notes</h2>
            <p>{error}</p>
            <button type="button" className="btn btn-ghost" onClick={() => loadNotes()}>
              Try again
            </button>
          </div>
        )}

        {status === 'ready' && notes.length === 0 && (
          <div className="empty-state">
            <h2>No notes yet</h2>
            <p>Create your first note to get started.</p>
            <button type="button" className="btn btn-primary" onClick={openNewNote}>
              New note
            </button>
          </div>
        )}

        {status === 'ready' && notes.length > 0 && (
          <div className="notes-grid">
            {notes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                deleting={deletingId === note.id}
                onOpen={(id) => navigate(`/notes/${id}/edit`)}
                onDelete={setNoteToDelete}
              />
            ))}
          </div>
        )}
      </main>

      {noteToDelete && (
        <ConfirmDialog
          title="Delete note?"
          message={`"${noteToDelete.title}" will be permanently deleted.`}
          confirmLabel="Delete"
          onConfirm={confirmDelete}
          onCancel={() => setNoteToDelete(null)}
        />
      )}
    </div>
  );
}
