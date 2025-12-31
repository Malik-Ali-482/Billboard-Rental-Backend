import {
  Controller,
  Post,
  Get,
  Body,
  Req,
  UseGuards,
  Param,
} from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('bookings')
export class BookingsController {
  constructor(private bookingsService: BookingsService) {}

  // ADVERTISER — Create booking
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('advertiser')
  @Post()
  async create(@Req() req: any, @Body() body: any) {
    return this.bookingsService.createBooking({
      billboardId: body.billboardId,
      advertiserId: req.user.userId,
      startDate: body.startDate,
      endDate: body.endDate,
      totalPrice: body.totalPrice,
    });
  }

  // ADVERTISER — View own bookings
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('advertiser')
  @Get('my')
  async myBookings(@Req() req: any) {
    return this.bookingsService.findByAdvertiser(req.user.userId);
  }

  // OWNER — View bookings for my billboards
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('owner')
  @Get('owner')
  async ownerBookings(@Req() req: any) {
    return this.bookingsService.findByOwner(req.user.userId);
  }

  @Get('billboard/:id')
  async getByBillboard(@Param('id') id: string) {
    return this.bookingsService.findByBillboard(Number(id));
  }

  @Get('user/:id')
  async getByUserId(@Param('id') id: string) {
    return this.bookingsService.findByUserId(Number(id));
  }
}
