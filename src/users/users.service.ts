import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from './user.entity';
import { Billboard, BillboardStatus } from '../billboards/billboard.entity';
import { Booking } from '../bookings/booking.entity';

@Injectable()
export class UsersService {
  constructor(
        @InjectRepository(User)
    private readonly usersRepo: Repository<User>,

    @InjectRepository(Billboard)
    private readonly billboardsRepo: Repository<Billboard>,

    @InjectRepository(Booking)
    private readonly bookingsRepo: Repository<Booking>,
  ) {}

  async createUser(
    name: string,
    email: string,
    password: string,
    role: UserRole,
  ): Promise<User> {

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = this.usersRepo.create({
      name,
      email,
      password: hashedPassword,
      role,
    });

    return this.usersRepo.save(user);
  }

  async findByEmail(email: string) {
  return this.usersRepo.findOne({ where: { email } });
}

  async resetPassword(email: string): Promise<void> {
    const user = await this.usersRepo.findOne({ where: { email } });

    if (!user) {
      throw new Error('User not found');
    }

    // Generate a new random password
    const newPassword = Math.random().toString(36).slice(-10);

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Replace old password
    user.password = hashedPassword;
    await this.usersRepo.save(user);
  }


  async getOwnerStats(ownerId: number) {
  const totalBillboards = await this.billboardsRepo.count({
    where: { ownerId },
  });

  const approvedBillboards = await this.billboardsRepo.count({
    where: { ownerId, status: BillboardStatus.APPROVED },
  });

  const pendingBillboards = await this.billboardsRepo.count({
    where: { ownerId, status: BillboardStatus.PENDING },
  });

  const totalBookings = await this.bookingsRepo
    .createQueryBuilder('booking')
    .leftJoin('booking.billboard', 'billboard')
    .where('billboard.ownerId = :ownerId', { ownerId })
    .getCount();

  return {
    totalBillboards,
    approvedBillboards,
    pendingBillboards,
    totalBookings,
  };
}

  async getAdminStats() {
    const totalUsers = await this.usersRepo.count();
    const totalBillboards = await this.billboardsRepo.count();
    const totalBookings = await this.bookingsRepo.count();

    return {
      totalUsers,
      totalBillboards,
      totalBookings,
    };
  }

}
