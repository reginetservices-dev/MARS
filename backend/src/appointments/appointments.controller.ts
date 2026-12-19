import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';

import { AppointmentsService } from './appointments.service';

import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';

import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';

@Controller('appointments')
@UseGuards(JwtAuthGuard)
export class AppointmentsController {
  constructor(
    private readonly appointmentsService: AppointmentsService,
  ) {}

  // ============================================================
  // GET ALL APPOINTMENTS
  // ============================================================

  @Get()
  async findAll() {
    const appointments =
      await this.appointmentsService.findAll();

    return {
      value: appointments,
      Count: appointments.length,
    };
  }

  // ============================================================
  // GET APPOINTMENT BY ID
  // ============================================================

  @Get(':id')
  async findOne(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.appointmentsService.findOne(id);
  }

  // ============================================================
  // CREATE APPOINTMENT
  // ============================================================

  @Post()
  async create(
    @Body() dto: CreateAppointmentDto,
    @Request() req: any,
  ) {
    // ----------------------------------------------------------
    // Get logged-in user from JWT
    // ----------------------------------------------------------

    const userId = req.user?.userId;

    if (!userId) {
      throw new Error(
        'Authenticated user information not found.',
      );
    }

    return this.appointmentsService.create(
      dto,
      Number(userId),
    );
  }

  // ============================================================
  // UPDATE APPOINTMENT
  // ============================================================

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,

    @Body() dto: UpdateAppointmentDto,
  ) {
    return this.appointmentsService.update(
      id,
      dto,
    );
  }

  // ============================================================
  // DELETE APPOINTMENT
  // ============================================================

  @Delete(':id')
  async remove(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.appointmentsService.remove(id);
  }
}