import { Router } from 'express';
import { validateBody } from '../middleware/validate.js';
import { CreateNoteSchema, UpdateNoteSchema } from '@artemis/shared';
import * as noteService from '../services/noteService.js';

export const notesRouter = Router();

notesRouter.get('/', async (req, res, next) => {
  try {
    const nodeId = req.query.node_id as string;
    if (!nodeId) {
      res.status(400).json({ error: 'Query parameter "node_id" is required' });
      return;
    }
    const result = await noteService.listByNode(nodeId);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

notesRouter.post('/', validateBody(CreateNoteSchema), async (req, res, next) => {
  try {
    const note = await noteService.create(req.body);
    res.status(201).json(note);
  } catch (err) {
    next(err);
  }
});

notesRouter.patch('/:id', validateBody(UpdateNoteSchema), async (req, res, next) => {
  try {
    const note = await noteService.update(req.params.id as string, req.body);
    if (!note) {
      res.status(404).json({ error: 'Note not found' });
      return;
    }
    res.json(note);
  } catch (err) {
    next(err);
  }
});

notesRouter.delete('/:id', async (req, res, next) => {
  try {
    await noteService.remove(req.params.id as string);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});
