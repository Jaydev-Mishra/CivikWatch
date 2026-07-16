import { Controller, Get } from '@nestjs/common';
import { PublicService } from './public.service';

@Controller('/api/public/stats')
export class PublicStatsController {
  constructor(private readonly pub: PublicService) {}

  @Get()
  get() {
    return this.pub.stats();
  }
}
