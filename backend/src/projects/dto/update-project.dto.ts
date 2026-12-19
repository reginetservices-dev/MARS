import {
  IsDateString,
  IsIn,
  IsInt,
  IsLatitude,
  IsLongitude,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class UpdateProjectDto {
  @IsString()
  @IsOptional()
  @MaxLength(200)
  name?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  location?: string;

  // ============================================================
  // GPS LOCATION
  // ============================================================

  @IsLatitude()
  @IsOptional()
  latitude?: number;

  @IsLongitude()
  @IsOptional()
  longitude?: number;

  // ============================================================
  // GEOFENCE RADIUS
  // ============================================================

  @IsInt()
  @Min(50)
  @Max(5000)
  @IsOptional()
  locationRadius?: number;

  // ============================================================
  // RERA
  // ============================================================

  @IsString()
  @IsOptional()
  @MaxLength(100)
  reraNumber?: string;

  @IsDateString()
  @IsOptional()
  reraRegistered?: string;

  // ============================================================
  // STATUS
  // ============================================================

  @IsIn([
    'DRAFT',
    'ACTIVE',
    'COMPLETED',
    'ON_HOLD',
    'CLOSED',
  ])
  @IsOptional()
  status?: string;
}