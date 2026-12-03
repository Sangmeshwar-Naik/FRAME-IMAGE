import mongoose, { Schema } from 'mongoose';

const collectionSchema = new Schema({
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  description: { type: String, trim: true, maxlength: 300, default: '' },
  coverImage: { type: Schema.Types.ObjectId, ref: 'Image', default: null }
}, { timestamps: true });

collectionSchema.index({ owner: 1, name: 1 }, { unique: true });
export const Collection = mongoose.model('Collection', collectionSchema);
