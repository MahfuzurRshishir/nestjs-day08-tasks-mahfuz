import * as mongoose from 'mongoose';

export const CategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true },
    color: { type: String },
    icon: { type: String },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Compound unique index: (userId + slug)
CategorySchema.index({ userId: 1, slug: 1 }, { unique: true });

// Optional text index for search
CategorySchema.index({ name: 'text' });

export interface Category extends mongoose.Document {
  name: string;
  slug: string;
  color?: string;
  icon?: string;
  userId: mongoose.Types.ObjectId;
  isDeleted: boolean;
  deletedAt?: Date;
}
