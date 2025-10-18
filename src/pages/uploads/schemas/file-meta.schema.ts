import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class FileMeta {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ required: true, unique: true })
  fileId: string;

  @Prop({ required: true })
  url: string;

  @Prop({ required: true })
  mime: string;

  @Prop({ required: true })
  size: number;

  @Prop()
  originalName: string;

  @Prop()
  createdAt: Date;
}

export type FileMetaDocument = FileMeta & Document;
export const FileMetaSchema = SchemaFactory.createForClass(FileMeta);