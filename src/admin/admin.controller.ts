import { Controller, Get, Post, Body, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { BookSlotDto } from './dto/book-slot.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/decorators/roles.decorator';

@ApiTags('Admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('slots')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'View all user availability slots (date-wise)' })
  @ApiQuery({ name: 'date', required: false, description: 'Filter by specific date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'userId', required: false, description: 'Filter by specific user' })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by status (available/booked)' })
  @ApiResponse({ 
    status: 200, 
    description: 'Available slots retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          additionalProperties: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                slotId: { type: 'string', example: '507f1f77bcf86cd799439011' },
                userId: { type: 'string', example: '507f1f77bcf86cd799439012' },
                userName: { type: 'string', example: 'John Doe' },
                startTime: { type: 'string', example: '10:00' },
                endTime: { type: 'string', example: '10:30' },
                status: { type: 'string', example: 'available' }
              }
            }
          }
        }
      }
    }
  })
  async getAvailableSlots(
    @Query('date') date?: string,
    @Query('userId') userId?: string,
    @Query('status') status?: string,
  ) {
    return this.adminService.getAvailableSlots(date, userId, status);
  }

  @Post('book-slot')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Book an available slot' })
  @ApiResponse({ 
    status: 200, 
    description: 'Slot booked successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            slotId: { type: 'string', example: '507f1f77bcf86cd799439011' },
            userId: { type: 'string', example: '507f1f77bcf86cd799439012' },
            date: { type: 'string', example: '2025-03-01' },
            startTime: { type: 'string', example: '10:00' },
            endTime: { type: 'string', example: '10:30' },
            bookedBy: { type: 'string', example: 'admin_id' },
            bookedAt: { type: 'string', example: '2025-03-01T10:00:00.000Z' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Slot not found or not available',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        message: { type: 'string', example: 'Slot not found or not available' }
      }
    }
  })
  async bookSlot(@Body() bookSlotDto: BookSlotDto, @Request() req) {
    const result = await this.adminService.bookSlot(bookSlotDto, req.user.id);
    
    return {
      message: 'Slot booked successfully',
      ...result,
    };
  }
} 