import { Router } from 'express';
import config from '../config';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: config.SERVICE_NAME,
    time: new Date().toISOString(),
  });
});

export default router;
