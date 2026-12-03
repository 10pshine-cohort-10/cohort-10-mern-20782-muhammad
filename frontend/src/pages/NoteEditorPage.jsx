import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { createNote, fetchNote, updateNote } from '../api/notes';

export default function NoteEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [form, setForm] = useState({ title: '', content: '' });
  const [loading, setLoading] = useState(isEditing);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) {
      return undefined;
    }

    let active = true;

    fetchNote(id)
      .then((res) => {
        if (active) {
          setForm({ title: res.data.note.title, content: res.data.note.content });
        }
      })
      .catch((err) => {
        if (active) {
          setLoadError(
            err.response?.status === 404
              ? 'This note does not exist or was deleted.'
              : 'Could not load the note. Please try again.'
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      if (isEditing) {
        await updateNote(id, form);
      } else {
        await createNote(form);
      }
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Could not save the note. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page">
      <Navbar />

      <main className="editor">
        {loading && (
          <div className="editor-state" role="status" aria-label="Loading note">
            <span className="spinner" />
          </div>
        )}

        {loadError && (
          <div className="empty-state">
            <h2>Could not open this note</h2>
            <p>{loadError}</p>
            <button type="button" className="btn btn-ghost" onClick={() => navigate('/')}>
              Back to notes
            </button>
          </div>
        )}

        {!loading && !loadError && (
          <form onSubmit={handleSubmit}>
            <div className="editor-head">
              <h1>{isEditing ? 'Edit note' : 'New note'}</h1>
              <div className="editor-actions">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => navigate('/')}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving || !form.title.trim()}
                >
                  {saving ? 'Saving…' : 'Save note'}
                </button>
              </div>
            </div>

            {error && (
              <div className="alert" role="alert">
                {error}
              </div>
            )}

            <div className="card editor-card">
              <input
                className="editor-title"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Title"
                maxLength={120}
                autoComplete="off"
                autoFocus={!isEditing}
                disabled={saving}
              />
              <textarea
                className="editor-content"
                name="content"
                value={form.content}
                onChange={handleChange}
                placeholder="Start writing…"
                disabled={saving}
              />
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
