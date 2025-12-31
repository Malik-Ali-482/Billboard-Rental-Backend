import { Controller, Get, UseGuards, Post, Body, NotFoundException, Req } from '@nestjs/common';
import { UsersService } from './users.service';
import { UserRole } from './user.entity';
import {Roles} from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Post('register')
  async register(@Body() body: any) {
    const { name, email, password, role } = body;

    return this.usersService.createUser(
      name,
      email,
      password,
      role || UserRole.ADVERTISER,
    );
  }

    // ADMIN — Dashboard stats
@UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get('stats')
  async getAdminStats() {
    return this.usersService.getAdminStats();
  }
s
  // ✅ OWNER — own dashboard stats
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('owner')
  @Get('stats/owner')
  async getOwnerStats(@Req() req: any) {
    return this.usersService.getOwnerStats(req.user.userId);
  }

  @Post('forgot-password')
  async forgotPassword(@Body() body: any) {
    try {
      await this.usersService.resetPassword(body.email);

      return {
        message: 'Password has been reset successfully. Please contact admin to receive the new password.',
      };
    } catch {
      throw new NotFoundException('User not found');
    }
  }
}
