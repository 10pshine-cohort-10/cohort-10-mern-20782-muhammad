import { Router } from 'express';
import {
  listNotes,
  createNote,
  getNote,
  updateNote,
  deleteNote,
  exportNotes,
  importNotes,
} from '../controllers/note.controller.js';
import { validate } from '../middleware/validate.js';
import requireAuth from '../middleware/auth.js';
import {
  createNoteSchema,
  updateNoteSchema,
  importNotesSchema,
} from '../validations/note.schema.js';

const router = Router();

router.use(requireAuth);

router.get('/', listNotes);
router.get('/export', exportNotes);
router.post('/', validate(createNoteSchema), createNote);
router.post('/import', validate(importNotesSchema), importNotes);
router.get('/:id', getNote);
router.put('/:id', validate(updateNoteSchema), updateNote);
router.delete('/:id', deleteNote);

export default router;
