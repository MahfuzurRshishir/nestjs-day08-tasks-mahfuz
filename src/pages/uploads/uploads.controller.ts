
import {
    Controller,
    Post,
    Get,
    Param,
    Res,
    UploadedFile,
    UseInterceptors,
    UseGuards,
    Req,
    HttpCode,
    HttpStatus,
    BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { AuthGuard } from '@nestjs/passport';
import { UploadsService } from './uploads.service';
import type { Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';

const MAX_SIZE = 3 * 1024 * 1024; // 3MB
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];

function fileFilter(req, file, cb) {
    if (!ALLOWED_MIME.includes(file.mimetype)) {
        return cb(new BadRequestException('Invalid file type'), false);
    }
    cb(null, true);
}

function filename(req, file, cb) {
    const unique = uuidv4();
    cb(null, unique + extname(file.originalname));
}


@UseGuards(AuthGuard('jwt'))
@Controller('uploads')
export class UploadsController {
    constructor(private readonly uploadsService: UploadsService) { }

    @Post('receipt')
    @HttpCode(HttpStatus.CREATED)
    @UseInterceptors(
        FileInterceptor('file', {
            storage: diskStorage({
                destination: './uploads/receipts',
                filename,
            }),
            fileFilter,
            limits: { fileSize: MAX_SIZE },
        }),
    )
    async uploadReceipt(@UploadedFile() file: Express.Multer.File, @Req() req: any) {
        if (!file) throw new BadRequestException('No file uploaded');
        // Save file info in DB or return directly
        const fileMeta = await this.uploadsService.saveFileMeta(file, req.user.userId ?? req.user.sub);
        return {
            success: true,
            message: 'Receipt uploaded',
            data: fileMeta,
        };
    }

    @Get('receipts/:fileId')
    async serveReceipt(
        @Param('fileId') fileId: string,
        @Req() req: any,
        @Res() res: Response,
    ) {
        const userId = req.user.userId ?? req.user.sub;
        const fileMeta = await this.uploadsService.getFileMeta(fileId, userId);
        if (!fileMeta) throw new BadRequestException('File not found');
        const filePath = path.join(process.cwd(), 'uploads/receipts', fileMeta.fileId);
        if (!fs.existsSync(filePath)) throw new BadRequestException('File not found');
        res.setHeader('Content-Type', fileMeta.mime);
        res.setHeader('Content-Disposition', `inline; filename=\"${fileMeta.originalName}\"`);
        fs.createReadStream(filePath).pipe(res);
    }
}
