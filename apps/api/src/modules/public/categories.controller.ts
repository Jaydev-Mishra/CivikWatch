import { Controller, Get } from '@nestjs/common';
import { PublicService } from './public.service';

@Controller('/api/public/categories')
export class CategoriesController {
  constructor(private readonly pub: PublicService) {}

  @Get()
  list() {
    return this.pub.listCategoriesWithCounts();
  }
}
