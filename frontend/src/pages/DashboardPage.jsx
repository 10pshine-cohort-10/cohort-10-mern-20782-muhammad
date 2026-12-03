import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useNotes from '../hooks/useNotes';
import Navbar from '../components/Navbar';
import NoteCard from '../components/NoteCard';
import ConfirmDialog from '../components/ConfirmDialog';
import { exportNotes, importNotes } from '../api/notes';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { notes, status, error, deleteError, deletingId, loadNotes, removeNote } = useNotes();
  const [noteToDelete, setNoteToDelete] = useState(null);
  const [searchInput, setSearchInput] = useState('');
  const [actionError, setActionError] = useState('');
  const [busyAction, setBusyAction] = useState(null);
  const fileInputRef = useRef(null);

  const firstName = user?.name?.split(' ')[0] || 'there';
  const search = searchInput.trim();

  useEffect(() => {
    const timer = setTimeout(() => {
      loadNotes(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search, loadNotes]);

  function openNewNote() {
    navigate('/notes/new');
  }

  function confirmDelete() {
    removeNote(noteToDelete.id);
    setNoteToDelete(null);
  }

  async function handleExport() {
    setBusyAction('export');
    setActionError('');

    try {
      const res = await exportNotes();
      const url = URL.createObjectURL(res.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'notenest-notes.json';
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setActionError('Could not export your notes. Please try again.');
    } finally {
      setBusyAction(null);
    }
  }

  function handleImportClick() {
    fileInputRef.current?.click();
  }

  async function handleImportFile(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) {
      return;
    }

    setBusyAction('import');
    setActionError('');

    try {
      const text = await file.text();
      await importNotes(text);
      await loadNotes(search);
    } catch (err) {
      setActionError(
        err instanceof SyntaxError
          ? 'That file is not valid JSON.'
          : err.response?.data?.error?.message ||
              'Could not import the notes. Please try again.'
      );
    } finally {
      setBusyAction(null);
    }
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

        <div className="dashboard-tools">
          <input
            className="search-input"
            type="search"
            placeholder="Search notes…"
            aria-label="Search notes"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <div className="dashboard-tools-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={handleExport}
              disabled={busyAction !== null}
            >
              {busyAction === 'export' ? 'Exporting…' : 'Export'}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={handleImportClick}
              disabled={busyAction !== null}
            >
              {busyAction === 'import' ? 'Importing…' : 'Import'}
            </button>
            <input
              type="file"
              accept=".json,application/json"
              ref={fileInputRef}
              onChange={handleImportFile}
              hidden
            />
          </div>
        </div>

        {(deleteError || actionError) && (
          <div className="alert" role="alert">
            {deleteError || actionError}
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
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => loadNotes(search)}
            >
              Try again
            </button>
          </div>
        )}

        {status === 'ready' && notes.length === 0 && (
          <div className="empty-state">
            <h2>{search ? 'No matching notes' : 'No notes yet'}</h2>
            <p>
              {search
                ? `Nothing matches "${search}". Try a different search.`
                : 'Create your first note to get started.'}
            </p>
            {!search && (
              <button type="button" className="btn btn-primary" onClick={openNewNote}>
                New note
              </button>
            )}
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
