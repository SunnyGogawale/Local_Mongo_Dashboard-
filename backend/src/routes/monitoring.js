
import { Router } from 'express';
import { z } from 'zod';

import {
  asyncHandler,
  requireRole
} from '../middleware/security.js';

import { mongoManager } from
  '../services/mongoManager.js';

import { metricsStore } from
  '../services/metricsStore.js';

import { alertEngine } from
  '../services/alertEngine.js';

const router = Router();

router.get(
  '/monitoring/servers/:id/latest',
  asyncHandler(async (req, res) => {
    mongoManager.getServer(req.params.id);

    res.json({
      point: metricsStore.latest(req.params.id)
    });
  })
);

router.get(
  '/monitoring/servers/:id/history',
  asyncHandler(async (req, res) => {
    mongoManager.getServer(req.params.id);

    const limit = z.coerce.number()
      .int()
      .min(1)
      .max(720)
      .default(120)
      .parse(req.query.limit);

    res.json({
      serverId: req.params.id,
      points: metricsStore.history(
        req.params.id,
        limit
      )
    });
  })
);

router.get(
  '/monitoring/alerts',
  asyncHandler(async (req, res) => {
    res.json(alertEngine.list(req.query.serverId));
  })
);

router.post(
  '/monitoring/alerts/:id/acknowledge',
  requireRole('operator'),
  asyncHandler(async (req, res) => {
    res.json(alertEngine.acknowledge(
      req.params.id,
      req.user.id
    ));
  })
);

export default router;
