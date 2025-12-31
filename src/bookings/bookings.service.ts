import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Booking, BookingStatus } from './booking.entity';
import { Billboard } from '../billboards/billboard.entity';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private bookingsRepo: Repository<Booking>,
  ) {}

  async createBooking(data: any) {
    const { billboardId, startDate, endDate } = data;

    const start = new Date(startDate);
    const end = new Date(endDate);

    // Check for overlapping bookings
    const conflict = await this.bookingsRepo
      .createQueryBuilder('booking')
      .where('booking.billboardId = :billboardId', { billboardId })
      .andWhere(
        '(booking.startDate <= :end AND booking.endDate >= :start)',
        { start, end },
      )
      .andWhere('booking.status IN (:...statuses)', {
        statuses: [BookingStatus.PENDING, BookingStatus.CONFIRMED],
      })
      .getOne();

    if (conflict) {
      throw new BadRequestException(
        'Billboard is already booked for the selected dates',
      );
    }

    // ✅ No conflict → create booking
    const booking = this.bookingsRepo.create({
      ...data,
      startDate: start,
      endDate: end,
      status: BookingStatus.PENDING,
    });

    return this.bookingsRepo.save(booking);
  }

  async findByAdvertiser(advertiserId: number) {
    return this.bookingsRepo.find({ where: { advertiserId } });
  }

  async findByOwner(ownerId: number) { 
    return this.bookingsRepo
      .createQueryBuilder('booking')
      .leftJoin('billboards', 'billboard', 'billboard.id = booking.billboardId')
      .where('billboard.ownerId = :ownerId', { ownerId })
      .getMany();
  }


  async findByBillboard(billboardId: number) {
    return this.bookingsRepo.find({ where: { billboardId } });
  }

  async findByUserId(userId: number) {
    return this.findByAdvertiser(userId);
  }
}