import { Injectable, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { FileMeta, FileMetaDocument } from './schemas/file-meta.schema';

@Injectable()
export class UploadsService {
  constructor(
    @InjectModel(FileMeta.name) private readonly fileMetaModel: Model<FileMetaDocument>,
  ) {}

  async saveFileMeta(file: Express.Multer.File, userId: string) {
    const doc = await this.fileMetaModel.create({
      userId,
      fileId: file.filename,
      url: `/uploads/receipts/${file.filename}`,
      mime: file.mimetype,
      size: file.size,
      originalName: file.originalname,
      createdAt: new Date(),
    });
    return {
      fileId: doc.fileId,
      url: doc.url,
      mime: doc.mime,
      size: doc.size,
      originalName: doc.originalName,
    };
  }

  async getFileMeta(fileId: string, userId: string) {
    const file = await this.fileMetaModel.findOne({ fileId });
    if (!file) return null;
    if (String(file.userId) !== String(userId)) throw new ForbiddenException('Access denied');
    return file;
  }
}