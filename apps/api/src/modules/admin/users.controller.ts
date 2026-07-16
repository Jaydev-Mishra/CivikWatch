import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AdminService } from './admin.service';

const createSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6).max(80),
  role: z.enum(['ADMIN', 'MODERATOR']),
});

@Controller('/api/admin/users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminUsersController {
  constructor(private readonly admin: AdminService) {}

  @Get()
  list() {
    return this.admin.listUsers();
  }

  @Post()
  create(@Body() body: unknown) {
    const input = createSchema.parse(body);
    return this.admin.createUser(input);
  }
}
