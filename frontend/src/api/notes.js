import client from './client';

export function fetchNotes(config) {
  return client.get('/notes', config);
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
