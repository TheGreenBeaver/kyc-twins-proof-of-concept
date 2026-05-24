import type { RequestHandler } from 'express';
import { logger } from '../../logger';

export const requestTrackingMiddleware: RequestHandler = (req, _res, next) => {
  logger.debug(`Started ${req.method} ${req.originalUrl}`);
  return next();
};
