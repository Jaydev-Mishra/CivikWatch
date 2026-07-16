import { Module } from '@nestjs/common';
import { RolesGuard } from '../auth/roles.guard';
import { AdminCategoriesController } from './categories.controller';
import { DashboardController } from './dashboard.controller';
import { AdminReportsController } from './reports.controller';
import { AdminService } from './admin.service';
import { AdminUsersController } from './users.controller';

@Module({
  controllers: [
    DashboardController,
    AdminReportsController,
    AdminCategoriesController,
    AdminUsersController,
  ],
  providers: [AdminService, RolesGuard],
})
export class AdminModule {}
