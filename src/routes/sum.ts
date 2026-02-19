import { Router } from 'express';
import { z } from 'zod';

const router = Router();

const querySchema = z.object({
  a: z.coerce.number(),
  b: z.coerce.number(),
});

router.get('/v1/sum', (req, res, next) => {
  const parsed = querySchema.safeParse(req.query);

  if (!parsed.success) {
    return next(parsed.error);
  }

  const { a, b } = parsed.data;
  res.json({ sum: a + b });
});

export default router;
