import client from './client';

export function fetchNotes({ q, signal } = {}) {
  return client.get('/notes', {
    params: q ? { q } : undefined,
    signal,
  });
}

export function fetchNote(id) {
  return client.get(`/notes/${id}`);
}

export function createNote(payload) {
  return client.post('/notes', payload);
}

export function updateNote(id, payload) {
  return client.put(`/notes/${id}`, payload);
}

export function deleteNote(id) {
  return client.delete(`/notes/${id}`);
}

export function exportNotes() {
  return client.get('/notes/export', { responseType: 'blob' });
}

export function importNotes(fileText) {
  const payload = JSON.parse(fileText);
  return client.post('/notes/import', payload);
}
