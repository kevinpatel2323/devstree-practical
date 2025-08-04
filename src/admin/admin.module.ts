import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { Availability } from '../availability/entities/availability.entity';
import { User } from '../users/entities/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Availability, User]),
  ],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {} 