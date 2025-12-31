import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Booking } from '../bookings/booking.entity';

export enum BillboardStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

@Entity('billboards')
export class Billboard {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column('float')
  lat: number;

  @Column('float')
  lon: number;

  @Column()
  locationName: string;

  @Column()
  size: string;

  @Column()
  pricePerDay: number;

  @Column({ default: true })
  isAvailable: boolean;

  @Column({
    type: 'enum',
    enum: BillboardStatus,
    default: BillboardStatus.PENDING,
  })
  status: BillboardStatus;

  @Column()
  ownerId: number;

  @OneToMany(() => Booking, (booking) => booking.billboard)
  bookings: Booking[];

  @CreateDateColumn()
  createdAt: Date;
}
