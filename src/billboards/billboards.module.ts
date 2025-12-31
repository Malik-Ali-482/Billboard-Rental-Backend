import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Billboard } from './billboard.entity';
import { BillboardsService } from './billboards.service';
import { BillboardsController } from './billboards.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Billboard])],
  providers: [BillboardsService],
  controllers: [BillboardsController],
})
export class BillboardsModule {}
