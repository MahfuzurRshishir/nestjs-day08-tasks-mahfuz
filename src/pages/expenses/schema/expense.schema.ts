import * as mongoose from 'mongoose';

export const ExpenseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    amount: { type: Number, required: true },

    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    date: { type: Date, required: true, index: true },

    note: { type: String },

    paymentMethod: {
      type: String,
      enum: ['cash', 'bkash', 'card', 'other'],
      default: 'cash',
      index: true,
    },

    tags: { type: [String], default: [] },

    receipt: {
      fileId: { type: String },
      url: { type: String },
      mime: { type: String },
      size: { type: Number },
    },

    idempotencyKey: { type: String, unique: true, sparse: true },

    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date },

    // Recurring linkage
    isRecurring: { type: Boolean, default: false, index: true },
    recurringExpenseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'RecurringExpense',
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Indexing for faster queries
ExpenseSchema.index({ userId: 1, date: -1 });
ExpenseSchema.index({ categoryId: 1, userId: 1 });
ExpenseSchema.index({ title: 'text', note: 'text' });

// Enable virtuals in JSON output
ExpenseSchema.set('toObject', { virtuals: true });
ExpenseSchema.set('toJSON', { virtuals: true });

export interface Expense extends mongoose.Document {
  title: string;
  amount: number;
  categoryId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  date: Date;
  note?: string;
  paymentMethod: 'cash' | 'bkash' | 'card' | 'other';
  tags: string[];
  receipt?: { fileId: string; url: string; mime: string; size: number };
  idempotencyKey?: string;
  isDeleted: boolean;
  deletedAt?: Date;
  isRecurring: boolean;
  recurringExpenseId?: mongoose.Types.ObjectId;
}
