import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { z } from 'zod';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AdminService } from './admin.service';

const createSchema = z.object({
  name: z.string().min(2).max(40),
  slug: z.string().min(2).max(40),
  icon: z.string().min(2).max(40),
  color: z.string().min(4).max(12),
});

const updateSchema = z.object({
  name: z.string().min(2).max(40).optional(),
  icon: z.string().min(2).max(40).optional(),
  color: z.string().min(4).max(12).optional(),
});

@Controller('/api/admin/categories')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminCategoriesController {
  constructor(private readonly admin: AdminService) {}

  @Get()
  list() {
    return this.admin.listCategories();
  }

  @Post()
  create(@Body() body: unknown) {
    const input = createSchema.parse(body);
    return this.admin.createCategory(input);
  }

  @Patch('/:id')
  update(@Param('id') id: string, @Body() body: unknown) {
    const input = updateSchema.parse(body);
    return this.admin.updateCategory(id, input);
  }

  @Delete('/:id')
  remove(@Param('id') id: string) {
    return this.admin.deleteCategory(id);
  }
}
