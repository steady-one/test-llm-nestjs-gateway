import { IsString, IsOptional, MinLength, MaxLength } from 'class-validator';

export class CreateKeyDto {
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name: string;
}
