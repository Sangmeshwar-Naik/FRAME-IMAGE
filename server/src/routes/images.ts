import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { cloudinary } from '../config/cloudinary.js';
import { env } from '../config/env.js';
import { Image } from '../models/Image.js';
import { Collection } from '../models/Collection.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.MAX_UPLOAD_MB * 1024 * 1024, files: 12 },
  fileFilter: (_req, file, cb) => {
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.mimetype))
      return cb(new Error('Only JPEG, PNG, WebP and AVIF images are allowed.'));
    cb(null, true);
  }
});

function uploadBuffer(buffer: Buffer, ownerId: string): Promise<any> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({
      folder: `frame/${ownerId}`,
      type: 'authenticated',
      resource_type: 'image',
      overwrite: false,
      unique_filename: true
    }, (error, result) => error ? reject(error) : resolve(result));
    stream.end(buffer);
  });
}

function signedImage(publicId: string) {
  return cloudinary.url(publicId, {
    secure: true, sign_url: true, type: 'authenticated',
    resource_type: 'image', transformation: [{ width: 1400, crop: 'limit', quality: 'auto', fetch_format: 'auto' }]
  });
}

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(60, Math.max(1, Number(req.query.limit) || 30));
    const filter: any = { owner: req.userId };
    if (req.query.favorite === 'true') filter.isFavorite = true;
    if (req.query.collection) filter.collection = req.query.collection;
    if (req.query.q) filter.$text = { $search: String(req.query.q) };
    const [items, total] = await Promise.all([
      Image.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Image.countDocuments(filter)
    ]);
    res.json({ items: items.map((item: any) => ({ ...item, id: String(item._id), url: signedImage(item.publicId) })), page, total, pages: Math.ceil(total / limit) });
  } catch (e) { next(e); }
});

router.post('/upload', requireAuth, upload.array('images', 12), async (req, res, next) => {
  const uploaded: any[] = [];
  try {
    const files = (req.files || []) as Express.Multer.File[];
    if (!files.length) return res.status(400).json({ message: 'Choose at least one image.' });
    const collectionId = req.body.collectionId || null;
    if (collectionId) {
      const collection = await Collection.findOne({ _id: collectionId, owner: req.userId });
      if (!collection) return res.status(404).json({ message: 'Collection not found.' });
    }
    for (const file of files) {
      const asset = await uploadBuffer(file.buffer, req.userId!);
      uploaded.push(asset);
      const doc = await Image.create({
        owner: req.userId, title: file.originalname.replace(/\.[^.]+$/, '').slice(0, 160) || 'Untitled',
        collection: collectionId, publicId: asset.public_id, assetId: asset.asset_id,
        format: asset.format, width: asset.width, height: asset.height,
        bytes: asset.bytes, resourceType: 'image', deliveryType: 'authenticated'
      });
      (req as any).savedImages ||= [];
      (req as any).savedImages.push({ ...doc.toObject(), id: doc.id, url: signedImage(asset.public_id) });
    }
    res.status(201).json({ items: (req as any).savedImages });
  } catch (e) {
    await Promise.allSettled(uploaded.map(a => cloudinary.uploader.destroy(a.public_id, { type: 'authenticated', resource_type: 'image' })));
    next(e);
  }
});

router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const item = await Image.findOne({ _id: req.params.id, owner: req.userId }).lean() as any;
    if (!item) return res.status(404).json({ message: 'Image not found.' });
    res.json({ ...item, id: String(item._id), url: signedImage(item.publicId) });
  } catch (e) { next(e); }
});

router.patch('/:id', requireAuth, async (req, res, next) => {
  try {
    const data = z.object({
      title: z.string().trim().min(1).max(160).optional(),
      description: z.string().max(1000).optional(),
      isFavorite: z.boolean().optional(),
      tags: z.array(z.string().trim().min(1).max(32)).max(20).optional(),
      collection: z.string().nullable().optional()
    }).parse(req.body);
    if (data.collection) {
      const collection = await Collection.findOne({ _id: data.collection, owner: req.userId });
      if (!collection) return res.status(404).json({ message: 'Collection not found.' });
    }
    const item = await Image.findOneAndUpdate({ _id: req.params.id, owner: req.userId }, data, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ message: 'Image not found.' });
    res.json({ ...item.toObject(), id: item.id, url: signedImage(item.publicId) });
  } catch (e) { next(e); }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const item = await Image.findOneAndDelete({ _id: req.params.id, owner: req.userId });
    if (!item) return res.status(404).json({ message: 'Image not found.' });
    await cloudinary.uploader.destroy(item.publicId, { type: 'authenticated', resource_type: 'image' });
    res.status(204).end();
  } catch (e) { next(e); }
});
export default router;
