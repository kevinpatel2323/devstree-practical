import { IsString, IsDateString, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAvailabilityDto {
  @ApiProperty({ 
    example: '2025-03-01',
    description: 'Date in YYYY-MM-DD format'
  })
  @IsDateString()
  date: string;

  @ApiProperty({ 
    example: '09:45',
    description: 'Start time in HH:MM format (24-hour)'
  })
  @IsString()
  @Matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'Start time must be in HH:MM format (24-hour)',
  })
  startTime: string;

  @ApiProperty({ 
    example: '19:15',
    description: 'End time in HH:MM format (24-hour)'
  })
  @IsString()
  @Matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'End time must be in HH:MM format (24-hour)',
  })
  endTime: string;
} 