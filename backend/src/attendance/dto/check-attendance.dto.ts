import {
  IsInt,
  IsLatitude,
  IsLongitude,
} from 'class-validator';

export class CheckAttendanceDto {
  @IsInt()
  projectId: number;

  @IsLatitude()
  latitude: number;

  @IsLongitude()
  longitude: number;
}