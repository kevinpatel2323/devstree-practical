import { IsString, IsDateString, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class BookSlotDto {
  @ApiProperty({ 
    example: '507f1f77bcf86cd799439011',
    description: 'User ID of the slot owner'
  })
  @IsString()
  userId: string;

  @ApiProperty({ 
    example: '2025-03-01',
    description: 'Date in YYYY-MM-DD format'
  })
  @IsDateString()
  date: string;

  @ApiProperty({ 
    example: '10:00',
    description: 'Start time in HH:MM format (24-hour)'
  })
  @IsString()
  @Matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'Start time must be in HH:MM format (24-hour)',
  })
  startTime: string;
} 