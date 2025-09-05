import { Request, Response, NextFunction } from 'express';
import { config } from '../config.js';

export function apiKeyAuth(req: Request, res: Response, next: NextFunction) {
  if (!config.apiKey) return next(); // disabled
  const key = req.header('x-api-key');
  if (key !== config.apiKey) return res.status(401).json({ error: 'Unauthorized' });
  next();
}