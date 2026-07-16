import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { MediaType, ReportStatus, Severity } from '@prisma/client';
import { randomUUID } from 'crypto';
import fs from 'fs';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { z } from 'zod';
import { PrismaService } from '../prisma/prisma.service';
import { PublicService } from './public.service';

const listSchema = z.object({
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  category: z.string().optional(),
  q: z.string().optional(),
  status: z
    .string()
    .optional()
    .transform((v) => (v ? v.split(',') : [])),
  severity: z
    .string()
    .optional()
    .transform((v) => (v ? v.split(',') : [])),
});

const createSchema = z.object({
  category: z.string().min(1),
  title: z.string().min(6).max(120),
  description: z.string().min(12).max(4000),
  locationLabel: z.string().min(2).max(120),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  severity: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('LOW'),
});

@Controller('/api/public/reports')
export class PublicReportsController {
  constructor(
    private readonly pub: PublicService,
    private readonly prisma: PrismaService,
  ) {}

  @Get()
  list(@Query() query: unknown) {
    const parsed = listSchema.parse(query);
    return this.pub.listPublicReports({
      cursor: parsed.cursor,
      limit: parsed.limit,
      category: parsed.category,
      q: parsed.q,
      status: parsed.status.filter(Boolean) as ReportStatus[],
      severity: parsed.severity.filter(Boolean) as Severity[],
    });
  }

  @Get('/:id')
  detail(@Param('id') id: string) {
    return this.pub.getPublicReportDetail(id);
  }

  @Post()
  create(@Body() body: unknown) {
    const input = createSchema.parse(body);
    return this.pub.createReport({
      category: input.category,
      title: input.title,
      description: input.description,
      locationLabel: input.locationLabel,
      latitude: input.latitude,
      longitude: input.longitude,
      severity: input.severity,
    });
  }

  @Post('/:id/media')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (req, _file, cb) => {
          const reportId = (req.params as { id: string }).id;
          const base = join(process.cwd(), process.env.UPLOAD_DIR ?? 'uploads');
          const dest = join(base, reportId);
          fs.mkdirSync(dest, { recursive: true });
          cb(null, dest);
        },
        filename: (_req, file, cb) => {
          const ext = extname(file.originalname);
          cb(null, `${randomUUID()}${ext}`);
        },
      }),
      limits: { fileSize: 15 * 1024 * 1024 },
    }),
  )
  async uploadMedia(
    @Param('id') id: string,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (!file) return { ok: false };

    const report = await this.prisma.report.findUnique({
      where: { id },
      select: { id: true, status: true },
    });

    if (!report || report.status !== 'SUBMITTED') {
      fs.rmSync(file.path, { force: true });
      return { ok: false };
    }

    const relUrl = `/uploads/${report.id}/${file.filename}`;

    const media = await this.prisma.reportMedia.create({
      data: {
        reportId: report.id,
        type: file.mimetype.startsWith('video/')
          ? MediaType.VIDEO
          : MediaType.IMAGE,
        url: relUrl,
      },
    });

    await this.prisma.report.update({
      where: { id: report.id },
      data: { credibilityLevel: 'MEDIUM' },
    });

    return {
      ok: true,
      media: {
        id: media.id,
        type: media.type,
        url: media.url,
        createdAt: media.createdAt.toISOString(),
      },
    };
  }
}
