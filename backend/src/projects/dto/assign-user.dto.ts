import { IsInt, Min } from 'class-validator';

export class AssignUserDto {
  @IsInt()
  @Min(1)
  userId: number;
}