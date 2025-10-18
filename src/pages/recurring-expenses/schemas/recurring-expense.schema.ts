import * as mongoose from 'mongoose';

export const RecurringExpenseSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    title: { type: String, required: true, trim: true },

    amount: { type: Number, required: true, min: 0 },

    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },

    cadence: {
      type: String,
      required: true,
      enum: ['daily', 'weekly', 'monthly'],
      index: true,
    },

    startDate: { type: Date, required: true },
    endDate: { type: Date },

    // next run date for cron job
    nextRunDate: { type: Date, required: true, index: true },

    // safeguard for idempotent expense generation
    lastRunDate: { type: Date },

    // internal key used by worker job to prevent duplicate runs
    idempotencyKey: { type: String, index: true },

    // safety + cleanup
    isActive: { type: Boolean, default: true, index: true },
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Compound index for unique recurrence schedule per user + title
RecurringExpenseSchema.index(
  { userId: 1, title: 1, cadence: 1 },
  { unique: false },
);

//  Index to quickly find due recurring jobs
RecurringExpenseSchema.index({ nextRunDate: 1, isActive: 1, isDeleted: 1 });

//  Virtuals setup for consistency with other schemas
RecurringExpenseSchema.set('toObject', { virtuals: true });
RecurringExpenseSchema.set('toJSON', { virtuals: true });
