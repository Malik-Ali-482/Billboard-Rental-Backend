import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User } from './user.entity';
import { Billboard } from '../billboards/billboard.entity';
import { Booking } from '../bookings/booking.entity';


@Module({
  imports: [TypeOrmModule.forFeature([User, Billboard, Booking])],
  providers: [UsersService],
  controllers: [UsersController],
  exports: [UsersService], 
})
export class UsersModule {}
