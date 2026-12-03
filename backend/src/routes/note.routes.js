import { Router } from 'express';
import { listNotes, createNote, getNote, updateNote, deleteNote } from '../controllers/note.controller.js';
import { validate } from '../middleware/validate.js';
import requireAuth from '../middleware/auth.js';
import { createNoteSchema, updateNoteSchema } from '../validations/note.schema.js';

const router = Router();

router.use(requireAuth);

router.get('/', listNotes);
router.post('/', validate(createNoteSchema), createNote);
router.get('/:id', getNote);
router.put('/:id', validate(updateNoteSchema), updateNote);
router.delete('/:id', deleteNote);

export default router;
