import * as noteService from '../services/note.service.js';
import ApiError from '../utils/ApiError.js';
import logger from '../utils/logger.js';

function toPublicNote(note) {
  return {
    id: note.id,
    title: note.title,
    content: note.content,
    createdAt: note.createdAt,
    updatedAt: note.updatedAt,
  };
}

export async function listNotes(req, res, next) {
  try {
    const notes = await noteService.listNotes(req.user.id, req.query.q?.trim());
    res.json({ notes: notes.map(toPublicNote) });
  } catch (err) {
    next(err);
  }
}

export async function exportNotes(req, res, next) {
  try {
    const notes = await noteService.listNotes(req.user.id);
    res.setHeader('Content-Disposition', 'attachment; filename="notenest-notes.json"');
    res.json({ notes: notes.map(toPublicNote) });
  } catch (err) {
    next(err);
  }
}

export async function importNotes(req, res, next) {
  try {
    const created = await noteService.importNotes(req.user.id, req.body.notes);
    logger.info({ userId: req.user.id, count: created.length }, 'Notes imported');
    res.status(201).json({ imported: created.length, notes: created.map(toPublicNote) });
  } catch (err) {
    next(err);
  }
}

export async function createNote(req, res, next) {
  try {
    const note = await noteService.createNote(req.user.id, req.body);
    logger.info({ userId: req.user.id, noteId: note.id }, 'Note created');
    res.status(201).json({ note: toPublicNote(note) });
  } catch (err) {
    next(err);
  }
}

export async function getNote(req, res, next) {
  try {
    const note = await noteService.getOwnedNote(req.params.id, req.user.id);
    if (!note) {
      throw new ApiError(404, 'Note not found.');
    }
    res.json({ note: toPublicNote(note) });
  } catch (err) {
    next(err);
  }
}

export async function updateNote(req, res, next) {
  try {
    const note = await noteService.updateOwnedNote(req.params.id, req.user.id, req.body);
    if (!note) {
      throw new ApiError(404, 'Note not found.');
    }
    logger.info({ userId: req.user.id, noteId: note.id }, 'Note updated');
    res.json({ note: toPublicNote(note) });
  } catch (err) {
    next(err);
  }
}

export async function deleteNote(req, res, next) {
  try {
    const deleted = await noteService.deleteOwnedNote(req.params.id, req.user.id);
    if (!deleted) {
      throw new ApiError(404, 'Note not found.');
    }
    logger.info({ userId: req.user.id, noteId: req.params.id }, 'Note deleted');
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
