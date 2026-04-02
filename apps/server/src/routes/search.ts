import { Router } from 'express';
import * as searchService from '../services/searchService.js';

export const searchRouter = Router();

searchRouter.get('/', async (req, res, next) => {
  try {
    const q = req.query.q as string;
    if (!q || q.length < 1) {
      res.status(400).json({ error: 'Query parameter "q" is required' });
      return;
    }
    const type = req.query.type as string | undefined;
    const limit = parseInt(req.query.limit as string) || 20;
    const results = await searchService.search({ q, type, limit: Math.min(limit, 100) });
    res.json(results);
  } catch (err) {
    next(err);
  }
});
