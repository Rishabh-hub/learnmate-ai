import { Router } from 'express';

const router = Router();

// Public. Used by hosting platforms and by the app's connection check.
router.get('/', (_req, res) => {
  res.json({ status: 'ok', uptimeSeconds: Math.round(process.uptime()) });
});

export default router;
