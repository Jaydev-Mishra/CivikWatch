import { Module } from '@nestjs/common';
import { CategoriesController } from './categories.controller';
import { PublicReportsController } from './reports.controller';
import { PublicStatsController } from './stats.controller';
import { PublicService } from './public.service';

@Module({
  controllers: [
    CategoriesController,
    PublicReportsController,
    PublicStatsController,
  ],
  providers: [PublicService],
})
export class PublicModule {}
