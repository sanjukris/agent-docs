import { Router } from 'express';
import { z } from 'zod';

const router = Router();

const querySchema = z.object({
  msg: z.string().min(1),
});

const bodySchema = z.object({
  msg: z.string().min(1),
});

router.get('/v1/echo', (req, res, next) => {
  const parsed = querySchema.safeParse({ msg: req.query.msg });

  if (!parsed.success) {
    return next(parsed.error);
  }

  res.json({ msg: parsed.data.msg });
});

router.post('/v1/echo', (req, res, next) => {
  const parsed = bodySchema.safeParse(req.body);

  if (!parsed.success) {
    return next(parsed.error);
  }

  res.json({ msg: parsed.data.msg });
});

export default router;
