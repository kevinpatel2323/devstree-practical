import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Availability } from '../availability/entities/availability.entity';
import { User } from '../users/entities/user.entity';
import { BookSlotDto } from './dto/book-slot.dto';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Availability)
    private availabilityRepository: Repository<Availability>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async getAvailableSlots(date?: string, userId?: string, status?: string) {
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
    
    const slots = await queryBuilder.getMany();

    // Filter out booked slots and adjacent slots
    const availableSlots = slots.filter(slot => {
      if (slot.status === 'booked') return false;
      
      // Check if this slot is adjacent to a booked slot
      const isAdjacent = slots.some(otherSlot => {
        if (otherSlot.status !== 'booked') return false;
        if (otherSlot.date !== slot.date) return false;
        
        // Check if slots are adjacent (immediately before or after)
        const slotStart = this.timeToMinutes(slot.startTime);
        const slotEnd = this.timeToMinutes(slot.endTime);
        const otherStart = this.timeToMinutes(otherSlot.startTime);
        const otherEnd = this.timeToMinutes(otherSlot.endTime);
        
        return slotEnd === otherStart || slotStart === otherEnd;
      });
      
      return !isAdjacent;
    });

    // Group by date
    const groupedSlots = availableSlots.reduce((acc, slot) => {
      if (!acc[slot.date]) {
        acc[slot.date] = [];
      }
      
      acc[slot.date].push({
        slotId: slot.id,
        userId: slot.userId,
        userName: slot.user.name,
        startTime: slot.startTime,
        endTime: slot.endTime,
        status: slot.status,
      });
      
      return acc;
    }, {});

    return groupedSlots;
  }

  private timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  async bookSlot(bookSlotDto: BookSlotDto, adminId: string) {
    const { userId, date, startTime } = bookSlotDto;
    
    // Find the specific slot
    const slot = await this.availabilityRepository.findOne({
      where: {
        userId,
        date,
        startTime,
        status: 'available',
      }
    });
    
    if (!slot) {
      throw new NotFoundException('Slot not found or not available');
    }
    
    // Check if user exists
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    
    // Book the slot
    slot.status = 'booked';
    slot.bookedBy = adminId;
    slot.bookedAt = new Date();
    
    const bookedSlot = await this.availabilityRepository.save(slot);
    
    return {
      slotId: bookedSlot.id,
      userId: bookedSlot.userId,
      date: bookedSlot.date,
      startTime: bookedSlot.startTime,
      endTime: bookedSlot.endTime,
      bookedBy: bookedSlot.bookedBy,
      bookedAt: bookedSlot.bookedAt,
    };
  }
} 