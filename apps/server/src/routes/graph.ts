import { Router } from 'express';
import * as graphService from '../services/graphService.js';

export const graphRouter = Router();

graphRouter.get('/', async (_req, res, next) => {
  try {
    const graph = await graphService.getFullGraph();
    res.json(graph);
  } catch (err) {
    next(err);
  }
});

graphRouter.get('/neighbors/:id', async (req, res, next) => {
  try {
    const depth = parseInt(req.query.depth as string) || 1;
    const result = await graphService.getNeighbors(req.params.id as string, Math.min(depth, 5));
    res.json(result);
  } catch (err) {
    next(err);
  }
});

graphRouter.get('/chain/:id', async (req, res, next) => {
  try {
    const result = await graphService.getManagementChain(req.params.id as string);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

graphRouter.get('/team/:id', async (req, res, next) => {
  try {
    const result = await graphService.getTeamMembers(req.params.id as string);
    res.json(result);
  } catch (err) {
    next(err);
  }
});
