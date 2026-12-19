import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateAppointmentDto {
  // ============================================================
  // APPOINTMENT TITLE
  // ============================================================

  @IsString()
  @IsNotEmpty()
  title: string;

  // ============================================================
  // APPOINTMENT DATE
  // ============================================================

  @IsDateString()
  appointmentDate: string;

  // ============================================================
  // STATUS
  // ============================================================

  @IsOptional()
  @IsString()
  status?: string;

  // ============================================================
  // NOTES
  // ============================================================

  @IsOptional()
  @IsString()
  notes?: string;

  // ============================================================
  // CLIENT
  // ============================================================

  @IsInt()
  clientId: number;

  // ============================================================
  // PROJECT
  // ============================================================

  @IsInt()
  projectId: number;

  // ============================================================
  // IMPORTANT
  // ============================================================
  // createdById is intentionally NOT received from frontend.
  //
  // It will be taken from the logged-in JWT user:
  //
  // req.user.userId
  //
  // This prevents one employee from creating an appointment
  // on behalf of another employee.
}