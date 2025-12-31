import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Billboard, BillboardStatus } from './billboard.entity';

@Injectable()
export class BillboardsService {
  constructor(
    @InjectRepository(Billboard)
    private billboardsRepo: Repository<Billboard>,
  ) {}

  // 1. CREATE — Always defaults to PENDING
  async createBillboard(data: Partial<Billboard>) {
    const billboard = this.billboardsRepo.create({
      ...data,
      status: BillboardStatus.PENDING,
    });
    return this.billboardsRepo.save(billboard);
  }

  // 2. PUBLIC — Get only approved listings
  async findApproved() {
    return this.billboardsRepo.find({
      where: { status: BillboardStatus.APPROVED },
    });
  }

  // 3. ADMIN — Get everything
  async findAll() {
    return this.billboardsRepo.find();
  }

  // 4. ADMIN — Get pending only
  async findPending() {
    return this.billboardsRepo.find({
      where: { status: BillboardStatus.PENDING },
    });
  }

  // 5. PUBLIC/OWNER — Find one by ID
  async findOne(id: number) {
    const billboard = await this.billboardsRepo.findOne({ where: { id } });
    if (!billboard) throw new NotFoundException('Billboard not found');
    return billboard;
  }

  // 6. OWNER — Get owned listings
  async findByOwner(ownerId: number) {
    return this.billboardsRepo.find({ where: { ownerId } });
  }

  // 7. ADMIN — Update status (approve/reject)
  async updateStatus(id: number, status: BillboardStatus) {
    const billboard = await this.findOne(id);
    billboard.status = status;
    return this.billboardsRepo.save(billboard);
  }

  // 8. OWNER — Update listing (resets to PENDING)
  async updateBillboard(id: number, ownerId: number, data: Partial<Billboard>) {
    const billboard = await this.findOne(id);

    // Security check: Ensure owner matches
    if (billboard.ownerId !== ownerId) {
      throw new BadRequestException('You do not have permission to edit this billboard');
    }

    // Prevent overwriting critical fields like id, ownerId, or status
    const { id: _id, ownerId: _ownerId, status: _status, ...updateData } = data;

    Object.assign(billboard, updateData);

    // When edited, it must be re-approved by an admin
    billboard.status = BillboardStatus.PENDING;

    return this.billboardsRepo.save(billboard);
  }

  // 9. OWNER/ADMIN — Delete listing
  async deleteBillboard(id: number, userId: number, userRole: string) {
    const billboard = await this.findOne(id);

    if (userRole !== 'admin' && billboard.ownerId !== userId) {
      throw new BadRequestException('You do not have permission to delete this billboard');
    }

    return this.billboardsRepo.remove(billboard);
  }
}