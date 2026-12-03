import { Router } from 'express';
import { z } from 'zod';
import { Collection } from '../models/Collection.js';
import { Image } from '../models/Image.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const rows = await Collection.find({ owner: req.userId }).sort({ updatedAt: -1 }).lean();
    const counts = await Image.aggregate([{ $match: { owner: (await import('mongoose')).default.Types.ObjectId.createFromHexString(req.userId!) } }, { $group: { _id: '$collection', count: { $sum: 1 } } }]);
    const countMap = new Map(counts.map(x => [String(x._id), x.count]));
    res.json({ items: rows.map((r: any) => ({ ...r, id: String(r._id), imageCount: countMap.get(String(r._id)) || 0 })) });
  } catch (e) { next(e); }
});
router.post('/', async (req, res, next) => {
  try {
    const data = z.object({ name: z.string().trim().min(1).max(80), description: z.string().max(300).optional() }).parse(req.body);
    const item = await Collection.create({ ...data, owner: req.userId });
    res.status(201).json({ ...item.toObject(), id: item.id, imageCount: 0 });
  } catch (e) { next(e); }
});
router.patch('/:id', async (req, res, next) => {
  try {
    const data = z.object({ name: z.string().trim().min(1).max(80).optional(), description: z.string().max(300).optional() }).parse(req.body);
    const item = await Collection.findOneAndUpdate({ _id: req.params.id, owner: req.userId }, data, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ message: 'Collection not found.' });
    res.json({ ...item.toObject(), id: item.id });
  } catch (e) { next(e); }
});
router.delete('/:id', async (req, res, next) => {
  try {
    const item = await Collection.findOneAndDelete({ _id: req.params.id, owner: req.userId });
    if (!item) return res.status(404).json({ message: 'Collection not found.' });
    await Image.updateMany({ owner: req.userId, collection: item._id }, { $set: { collection: null } });
    res.status(204).end();
  } catch (e) { next(e); }
});
export default router;
