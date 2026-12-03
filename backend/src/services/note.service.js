import mongoose from 'mongoose';
import Note from '../models/Note.js';

function ownedFilter(noteId, ownerId) {
  if (!mongoose.isValidObjectId(noteId)) {
    return null;
  }
  return { _id: noteId, owner: ownerId };
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function listNotes(ownerId, search) {
  const filter = { owner: ownerId };

  if (search) {
    const pattern = new RegExp(escapeRegExp(search), 'i');
    filter.$or = [{ title: pattern }, { content: pattern }];
  }

  return Note.find(filter).sort({ updatedAt: -1 });
}

export async function createNote(ownerId, { title, content }) {
  return Note.create({ title, content, owner: ownerId });
}

export async function importNotes(ownerId, notes) {
  const documents = notes.map((note) => ({ ...note, owner: ownerId }));
  return Note.insertMany(documents);
}

export async function getOwnedNote(noteId, ownerId) {
  const filter = ownedFilter(noteId, ownerId);
  return filter ? Note.findOne(filter) : null;
}

export async function updateOwnedNote(noteId, ownerId, updates) {
  const filter = ownedFilter(noteId, ownerId);
  if (!filter) {
    return null;
  }
  return Note.findOneAndUpdate(filter, updates, { new: true });
}

export async function deleteOwnedNote(noteId, ownerId) {
  const filter = ownedFilter(noteId, ownerId);
  if (!filter) {
    return false;
  }
  const result = await Note.deleteOne(filter);
  return result.deletedCount === 1;
}
