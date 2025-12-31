import {
  Controller,
  Post,
  Body,
  UseGuards,
  Req,
  Get,
  Param,
  Patch,
  Delete, // Added
  BadRequestException,
} from '@nestjs/common';
import { BillboardsService } from './billboards.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { BillboardStatus } from './billboard.entity';

@Controller('billboards')
export class BillboardsController {
  constructor(private billboardsService: BillboardsService) {}

  // 1. OWNER ONLY — Create Billboard
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('owner')
  @Post()
  async create(@Req() req: any, @Body() body: any) {
    return this.billboardsService.createBillboard({
      ...body,
      ownerId: req.user.userId,
    });
  }

  // 2. PUBLIC — View approved billboards
  @Get('approved')
  async getApproved() {
    return this.billboardsService.findApproved();
  }

  // 3. OWNER — Get my billboards 
  // (NOTE: This must stay above @Get(':id') so 'my' isn't treated as an ID)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('owner')
  @Get('my')
  async getMy(@Req() req: any) {
    return this.billboardsService.findByOwner(req.user.userId);
  }

  // 4. ADMIN — View all billboards (New Function)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get('all')
  async getAll() {
    return this.billboardsService.findAll(); // Ensure this exists in your service
  }

  // 5. ADMIN — View pending billboards
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get('pending')
  async getPending() {
    return this.billboardsService.findPending();
  }

  // 6. PUBLIC — View single billboard
  @Get(':id')
  async getOne(@Param('id') id: string) {
    const numId = Number(id);
    if (isNaN(numId)) {
      throw new BadRequestException('Invalid id');
    }
    return this.billboardsService.findOne(numId);
  }

  // 7. ADMIN — Approve billboard
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Patch(':id/approve')
  async approve(@Param('id') id: string) {
    const numId = Number(id);
    if (isNaN(numId)) {
      throw new BadRequestException('Invalid id');
    }
    return this.billboardsService.updateStatus(numId, BillboardStatus.APPROVED);
  }

  // 8. ADMIN — Reject billboard
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Patch(':id/reject')
  async reject(@Param('id') id: string) {
    const numId = Number(id);
    if (isNaN(numId)) {
      throw new BadRequestException('Invalid id');
    }
    return this.billboardsService.updateStatus(numId, BillboardStatus.REJECTED);
  }

  // 9. OWNER — Update billboard
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('owner')
  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Req() req: any,
    @Body() body: any,
  ) {
    const numId = Number(id);
    if (isNaN(numId)) {
      throw new BadRequestException('Invalid id');
    }

    return this.billboardsService.updateBillboard(
      numId,
      req.user.userId,
      body,
    );
  }

  // 10. OWNER/ADMIN — Delete billboard
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('owner', 'admin')
  @Delete(':id')
  async remove(@Param('id') id: string, @Req() req: any) {
    const numId = Number(id);
    if (isNaN(numId)) {
      throw new BadRequestException('Invalid id');
    }
    // Assumes role is on req.user
    return this.billboardsService.deleteBillboard(
      numId,
      req.user.userId,
      req.user.role,
    );
  }
}