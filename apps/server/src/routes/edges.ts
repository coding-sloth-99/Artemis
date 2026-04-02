import { Router } from 'express';
import { validateBody } from '../middleware/validate.js';
import { CreateEdgeSchema, UpdateEdgeSchema } from '@artemis/shared';
import * as edgeService from '../services/edgeService.js';

export const edgesRouter = Router();

edgesRouter.get('/', async (req, res, next) => {
  try {
    const { type, source_id, target_id } = req.query;
    const result = await edgeService.list({
      type: type as string | undefined,
      source_id: source_id as string | undefined,
      target_id: target_id as string | undefined,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

edgesRouter.post('/', validateBody(CreateEdgeSchema), async (req, res, next) => {
  try {
    const edge = await edgeService.create(req.body);
    res.status(201).json(edge);
  } catch (err) {
    next(err);
  }
});

edgesRouter.patch('/:id', validateBody(UpdateEdgeSchema), async (req, res, next) => {
  try {
    const edge = await edgeService.update(req.params.id as string, req.body);
    if (!edge) {
      res.status(404).json({ error: 'Edge not found' });
      return;
    }
    res.json(edge);
  } catch (err) {
    next(err);
  }
});

edgesRouter.delete('/:id', async (req, res, next) => {
  try {
    await edgeService.remove(req.params.id as string);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});
