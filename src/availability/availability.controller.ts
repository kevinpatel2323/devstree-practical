import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AvailabilityService } from './availability.service';
import { CreateAvailabilityDto } from './dto/create-availability.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/decorators/roles.decorator';

@ApiTags('Availability')
@Controller('availability')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AvailabilityController {
  constructor(private readonly availabilityService: AvailabilityService) {}

  @Post()
  @Roles(Role.USER)
  @ApiOperation({ summary: 'Add user availability slots' })
  @ApiResponse({ 
    status: 201, 
    description: 'Availability slots created successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            slotsCreated: { type: 'number', example: 19 },
            slots: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  date: { type: 'string', example: '2025-03-01' },
                  startTime: { type: 'string', example: '09:45' },
                  endTime: { type: 'string', example: '10:15' },
                  status: { type: 'string', example: 'available' }
                }
              }
            }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Validation error',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        message: { type: 'string', example: 'Date must be within 7 days from today' }
      }
    }
  })
  async createAvailability(@Body() createAvailabilityDto: CreateAvailabilityDto, @Request() req) {
    const result = await this.availabilityService.createAvailability(
      req.user.id,
      createAvailabilityDto,
    );
    
    return {
      message: 'Availability slots created successfully',
      ...result,
    };
  }
} 