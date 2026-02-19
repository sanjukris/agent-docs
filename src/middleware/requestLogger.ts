import pino from 'pino';
import { randomUUID } from 'crypto';
import type { Request, Response } from 'express';
import config from '../config';

const logger = pino({ level: config.LOG_LEVEL });

// eslint-disable-next-line @typescript-eslint/no-var-requires
const pinoHttp = require('pino-http');

const requestLogger = pinoHttp({
  logger,
  genReqId: (req: Request, res: Response) => {
    const headerValue = req.headers['x-request-id'];

    if (typeof headerValue === 'string' && headerValue.length > 0) {
      res.setHeader('x-request-id', headerValue);
      return headerValue;
    }

    if (Array.isArray(headerValue) && headerValue.length > 0) {
      res.setHeader('x-request-id', headerValue[0]);
      return headerValue[0];
    }

    const id = randomUUID();
    res.setHeader('x-request-id', id);
    return id;
  },
});

export { logger, requestLogger };
