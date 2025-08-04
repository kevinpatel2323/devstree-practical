import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Availability } from './entities/availability.entity';
import { CreateAvailabilityDto } from './dto/create-availability.dto';

@Injectable()
export class AvailabilityService {
  constructor(
    @InjectRepository(Availability)
    private availabilityRepository: Repository<Availability>,
  ) {}

  private generateTimeSlots(startTime: string, endTime: string): string[][] {
    const slots: string[][] = [];
    const [startHour, startMinute] = startTime.split(':').map(Number);
    const [endHour, endMinute] = endTime.split(':').map(Number);
    
    let currentHour = startHour;
    let currentMinute = startMinute;
    
    while (
      currentHour < endHour || 
      (currentHour === endHour && currentMinute < endMinute)
    ) {
      const slotStart = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;
      
      // Add 30 minutes
      currentMinute += 30;
      if (currentMinute >= 60) {
        currentHour += 1;
        currentMinute -= 60;
      }
      
      const slotEnd = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;
      
      // Only add slot if it doesn't exceed end time
      if (currentHour < endHour || (currentHour === endHour && currentMinute <= endMinute)) {
        slots.push([slotStart, slotEnd]);
      }
    }
    
    return slots;
  }

  private validateDateRange(date: string): void {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const selectedDate = new Date(date);
    selectedDate.setHours(0, 0, 0, 0);
    
    const maxDate = new Date();
    maxDate.setDate(today.getDate() + 7);
    
    if (selectedDate < today) {
      throw new BadRequestException('Date must be today or in the future');
    }
    
    if (selectedDate > maxDate) {
      throw new BadRequestException('Date must be within 7 days from today');
    }
  }

  private validateTimeRange(startTime: string, endTime: string): void {
    const [startHour, startMinute] = startTime.split(':').map(Number);
    const [endHour, endMinute] = endTime.split(':').map(Number);
    
    const startMinutes = startHour * 60 + startMinute;
    const endMinutes = endHour * 60 + endMinute;
    
    if (startMinutes >= endMinutes) {
      throw new BadRequestException('Start time must be before end time');
    }
    
    const duration = endMinutes - startMinutes;
    if (duration < 30) {
      throw new BadRequestException('Minimum slot duration is 30 minutes');
    }
  }

  async createAvailability(userId: string, createAvailabilityDto: CreateAvailabilityDto) {
    const { date, startTime, endTime } = createAvailabilityDto;
    
    // Validate date range
    this.validateDateRange(date);
    
    // Validate time range
    this.validateTimeRange(startTime, endTime);
    
    // Generate 30-minute slots
    const slots = this.generateTimeSlots(startTime, endTime);
    
    // Create availability slots
    const availabilitySlots = slots.map(([slotStart, slotEnd]) => ({
      userId,
      date,
      startTime: slotStart,
      endTime: slotEnd,
      status: 'available',
    }));
    
    // Save all slots to database
    const createdSlots = await this.availabilityRepository.save(availabilitySlots);
    
    return {
      slotsCreated: createdSlots.length,
      slots: createdSlots.map(slot => ({
        date: slot.date,
        startTime: slot.startTime,
        endTime: slot.endTime,
        status: slot.status,
      })),
    };
  }

  async findAvailableSlots(date?: string, userId?: string, status?: string) {
    const queryBuilder = this.availabilityRepository
      .createQueryBuilder('availability')
      .leftJoinAndSelect('availability.user', 'user');
    
    if (date) {
      queryBuilder.andWhere('availability.date = :date', { date });
    }
    if (userId) {
      queryBuilder.andWhere('availability.userId = :userId', { userId });
    }
    if (status) {
      queryBuilder.andWhere('availability.status = :status', { status });
    }
    
    return queryBuilder.getMany();
  }

  async bookSlot(slotId: string, bookedBy: string) {
    const slot = await this.availabilityRepository.findOne({ where: { id: slotId } });
    
    if (!slot) {
      throw new BadRequestException('Slot not found');
    }
    
    if (slot.status === 'booked') {
      throw new BadRequestException('Slot is already booked');
    }
    
    slot.status = 'booked';
    slot.bookedBy = bookedBy;
    slot.bookedAt = new Date();
    
    return this.availabilityRepository.save(slot);
  }
} 