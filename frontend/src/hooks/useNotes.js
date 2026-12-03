import { useCallback, useEffect, useState } from 'react';
import { deleteNote, fetchNotes } from '../api/notes';

export default function useNotes() {
  const [notes, setNotes] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  const loadNotes = useCallback(async (search = '') => {
    setStatus('loading');
    setError('');

    try {
      const res = await fetchNotes({ q: search });
      setNotes(res.data.notes);
      setStatus('ready');
    } catch (err) {
      setError(
        err.response?.data?.error?.message || 'Could not load your notes. Please try again.'
      );
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    if (!deleteError) {
      return undefined;
    }
    const timer = setTimeout(() => setDeleteError(''), 5000);
    return () => clearTimeout(timer);
  }, [deleteError]);

  async function removeNote(noteId) {
    setDeletingId(noteId);
    setDeleteError('');

    try {
      await deleteNote(noteId);
      setNotes((current) => current.filter((note) => note.id !== noteId));
    } catch {
      setDeleteError('Could not delete the note. Please try again.');
    } finally {
      setDeletingId(null);
    }
  }

  return { notes, status, error, deleteError, deletingId, loadNotes, removeNote };
}
