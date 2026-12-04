
import { Router } from 'express';
import { z } from 'zod';

import {
  requireRole,
  validate,
  asyncHandler
} from '../middleware/security.js';

import { mongoManager as manager } from
  '../services/mongoManager.js';

const router = Router();

const serverSchema = z.object({
  name: z.string().trim().min(2).max(100),
  uri: z.string().min(10).max(2048)
    .refine(value =>
      value.startsWith('mongodb://') ||
      value.startsWith('mongodb+srv://'),
      'Invalid MongoDB URI'
    )
});

const updateSchema = serverSchema.partial();

const pageSchema = z.object({
  page: z.coerce.number().int().min(1).max(10000)
    .default(1),
  limit: z.coerce.number().int().min(1).max(100)
    .default(20)
});

const actor = req => req.user.id;

router.get('/servers', asyncHandler(async (req, res) => {
  res.json(manager.list());
}));

router.post(
  '/servers',
  requireRole('admin'),
  validate(serverSchema),
  asyncHandler(async (req, res) => {
    const server = manager.register(
      req.validatedBody,
      actor(req)
    );

    res.status(201).json(server);
  })
);

router.patch(
  '/servers/:id',
  requireRole('admin'),
  validate(updateSchema),
  asyncHandler(async (req, res) => {
    res.json(await manager.update(
      req.params.id,
      req.validatedBody,
      actor(req)
    ));
  })
);

router.delete(
  '/servers/:id',
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    res.json(await manager.remove(
      req.params.id,
      actor(req)
    ));
  })
);

router.post(
  '/servers/:id/connect',
  requireRole('operator'),
  asyncHandler(async (req, res) => {
    res.json(await manager.connect(
      req.params.id,
      actor(req)
    ));
  })
);

router.post(
  '/servers/:id/disconnect',
  requireRole('operator'),
  asyncHandler(async (req, res) => {
    res.json(await manager.disconnect(
      req.params.id,
      actor(req)
    ));
  })
);

router.get(
  '/servers/:id/databases',
  asyncHandler(async (req, res) => {
    res.json(await manager.databases(req.params.id));
  })
);

router.get(
  '/servers/:id/databases/:db/collections',
  asyncHandler(async (req, res) => {
    res.json(await manager.collections(
      req.params.id,
      req.params.db
    ));
  })
);

router.get(
  '/servers/:id/databases/:db/collections/:col/documents',
  asyncHandler(async (req, res) => {
    const options = pageSchema.parse(req.query);

    res.json(await manager.documents(
      req.params.id,
      req.params.db,
      req.params.col,
      options
    ));
  })
);

router.get(
  '/servers/:id/databases/:db/collections/:col/documents/:documentId',
  asyncHandler(async (req, res) => {
    res.json(await manager.documentById(
      req.params.id,
      req.params.db,
      req.params.col,
      req.params.documentId
    ));
  })
);

router.get(
  '/servers/:id/databases/:db/collections/:col/indexes',
  asyncHandler(async (req, res) => {
    res.json(await manager.indexes(
      req.params.id,
      req.params.db,
      req.params.col
    ));
  })
);

router.get(
  '/servers/:id/databases/:db/collections/:col/stats',
  asyncHandler(async (req, res) => {
    res.json(await manager.stats(
      req.params.id,
      req.params.db,
      req.params.col
    ));
  })
);

router.get('/history', asyncHandler(async (req, res) => {
  res.json(manager.getHistory(req.query.serverId));
}));

export default router;
