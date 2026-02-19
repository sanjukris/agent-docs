import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { logger } from './requestLogger';

type KnownError = Error & {
  status?: number;
  statusCode?: number;
  details?: unknown;
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const knownError = err as KnownError;
  const isValidationError = err instanceof ZodError;
  const statusCode = isValidationError
    ? 400
    : knownError.status || knownError.statusCode || 500;
  const message = isValidationError
    ? 'Validation failed'
    : knownError.message || 'Internal Server Error';
  const details = isValidationError ? err.flatten() : knownError.details;

  if (statusCode >= 500) {
    logger.error({ err }, 'Unhandled error');
  } else {
    logger.warn({ err }, 'Request failed');
  }

  res.status(statusCode).json({
    error: {
      message,
      ...(details ? { details } : {}),
    },
  });
};
