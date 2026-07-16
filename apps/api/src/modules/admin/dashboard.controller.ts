import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthedRequest } from '../auth/auth.types';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AdminService } from './admin.service';

@Controller('/api/admin/dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'MODERATOR')
export class DashboardController {
  constructor(private readonly admin: AdminService) {}

  @Get()
  data() {
    return this.admin.dashboard();
  }

  @Get('/me')
  me(@Req() req: AuthedRequest) {
    return { user: req.user ?? null };
  }
}
