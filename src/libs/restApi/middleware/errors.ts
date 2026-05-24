import { ValidationError as YupValidationError } from 'yup';
import type { ErrorRequestHandler } from 'express';
import { getErrorLogData } from '../../../utils/formatting';
import { logger } from '../../logger';
import { PermissionError } from '../../../utils/errors';

function assumeHttpStatusByError(error: Error): number {
  if (error instanceof YupValidationError) {
    return 400;
  }

  if (error instanceof PermissionError) {
    return 403;
  }

  return 500;
}

export const errorHandlingMiddleware: ErrorRequestHandler = (err, req, res, _next) => {
  const reqInfoForLogs = {
    endpoint: req.originalUrl,
    method: req.method,
    reqBody: req.body,
    reqHeaders: req.headers,
    requestedBy: req.ips,
  };

  if (err instanceof Error) {
    const status = assumeHttpStatusByError(err);
    const logData = getErrorLogData(err);

    logger.error(err.message || logData.errorName, {
      error: {
        errorMessage: err.message,
        errorStack: err.stack,
        ...logData,
      },
      props: reqInfoForLogs,
    });

    res.status(status).json({ errorMessage: err.message, ...logData });

    return;
  }

  logger.error('API error - unknown type', {
    error: err,
    props: reqInfoForLogs,
  });

  res.status(500);
};
