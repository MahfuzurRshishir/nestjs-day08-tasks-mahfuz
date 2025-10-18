import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, SchemaTypes } from 'mongoose';

@Schema({ timestamps: true })
export class Budget extends Document {
  @Prop({ type: SchemaTypes.ObjectId, ref: 'User', required: true })
  userId: string;

  @Prop({ required: true })
  month: string; // Format: YYYY-MM

  @Prop({ required: true })
  limit: number;

  @Prop({ type: SchemaTypes.ObjectId, ref: 'Category', required: false, default: null })
  categoryId?: string | null;
}

export const BudgetSchema = SchemaFactory.createForClass(Budget);

// Compound unique index (userId, month, categoryId)
BudgetSchema.index({ userId: 1, month: 1, categoryId: 1 }, { unique: true });
