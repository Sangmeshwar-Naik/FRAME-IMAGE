import mongoose, { Schema } from 'mongoose';

const imageSchema = new Schema({
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, trim: true, maxlength: 160, default: 'Untitled' },
  description: { type: String, trim: true, maxlength: 1000, default: '' },
  tags: [{ type: String, trim: true, maxlength: 32 }],
  collection: { type: Schema.Types.ObjectId, ref: 'Collection', default: null },
  isFavorite: { type: Boolean, default: false },
  publicId: { type: String, required: true, unique: true },
  assetId: { type: String, required: true },
  format: { type: String, required: true },
  width: { type: Number, required: true },
  height: { type: Number, required: true },
  bytes: { type: Number, required: true },
  resourceType: { type: String, default: 'image' },
  deliveryType: { type: String, default: 'authenticated' }
}, { timestamps: true });

imageSchema.index({ owner: 1, createdAt: -1 });
imageSchema.index({ owner: 1, title: 'text', description: 'text', tags: 'text' });
export const Image = mongoose.model('Image', imageSchema);
