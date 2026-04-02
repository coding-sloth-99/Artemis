import { Router } from 'express';
import { validateBody } from '../middleware/validate.js';
import { CreateNodeSchema, UpdateNodeSchema } from '@artemis/shared';
import * as nodeService from '../services/nodeService.js';

export const nodesRouter = Router();

nodesRouter.get('/', async (req, res, next) => {
  try {
    const { type, status } = req.query;
    const result = await nodeService.list({
      type: type as string | undefined,
      status: status as string | undefined,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

nodesRouter.get('/:id', async (req, res, next) => {
  try {
    const result = await nodeService.getWithRelationships(req.params.id as string);
    if (!result) {
      res.status(404).json({ error: 'Node not found' });
      return;
    }
    res.json(result);
  } catch (err) {
    next(err);
  }
});

nodesRouter.post('/', validateBody(CreateNodeSchema), async (req, res, next) => {
  try {
    const node = await nodeService.create(req.body);
    res.status(201).json(node);
  } catch (err) {
    next(err);
  }
});

nodesRouter.patch('/:id', validateBody(UpdateNodeSchema), async (req, res, next) => {
  try {
    const node = await nodeService.update(req.params.id as string, req.body);
    if (!node) {
      res.status(404).json({ error: 'Node not found' });
      return;
    }
    res.json(node);
  } catch (err) {
    next(err);
  }
});

nodesRouter.delete('/:id', async (req, res, next) => {
  try {
    await nodeService.softDelete(req.params.id as string);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});
