import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ReportStatus } from '@prisma/client';
import { z } from 'zod';
import type { AuthedRequest } from '../auth/auth.types';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AdminService } from './admin.service';

const listSchema = z.object({
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  q: z.string().optional(),
  status: z
    .string()
    .optional()
    .transform((v) => (v ? v.split(',') : [])),
});

const rejectSchema = z.object({
  reason: z.string().min(2).max(240).optional(),
});

const statusSchema = z.object({
  status: z.enum(['APPROVED', 'IN_PROGRESS', 'RESOLVED']),
});

const mergeSchema = z.object({
  canonicalId: z.string().uuid(),
});

@Controller('/api/admin/reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'MODERATOR')
export class AdminReportsController {
  constructor(private readonly admin: AdminService) {}

  @Get()
  list(@Query() query: unknown) {
    const parsed = listSchema.parse(query);
    return this.admin.listReports({
      cursor: parsed.cursor,
      limit: parsed.limit,
      q: parsed.q,
      status: parsed.status.filter(Boolean) as ReportStatus[],
    });
  }

  @Get('/:id')
  get(@Param('id') id: string) {
    return this.admin.getReport(id);
  }

  @Post('/:id/approve')
  approve(@Param('id') id: string, @Req() req: AuthedRequest) {
    const actorUserId = req.user?.userId;
    return this.admin.approveReport({ id, actorUserId });
  }

  @Post('/:id/reject')
  reject(
    @Param('id') id: string,
    @Req() req: AuthedRequest,
    @Body() body: unknown,
  ) {
    const actorUserId = req.user?.userId;
    const input = rejectSchema.parse(body);
    return this.admin.rejectReport({ id, actorUserId, reason: input.reason });
  }

  @Post('/:id/status')
  setStatus(
    @Param('id') id: string,
    @Req() req: AuthedRequest,
    @Body() body: unknown,
  ) {
    const actorUserId = req.user?.userId;
    const input = statusSchema.parse(body);
    return this.admin.setStatus({
      id,
      actorUserId,
      status: input.status,
    });
  }

  @Post('/:id/merge')
  merge(
    @Param('id') sourceId: string,
    @Req() req: AuthedRequest,
    @Body() body: unknown,
  ) {
    const actorUserId = req.user?.userId;
    const input = mergeSchema.parse(body);
    return this.admin.mergeReport({
      sourceId,
      canonicalId: input.canonicalId,
      actorUserId,
    });
  }
}
