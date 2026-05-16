import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MinLength,
  Validate,
} from 'class-validator';
import { IsPasswordMatchingConstraint } from 'src/libs/common/decorators/is-password-mtaching-constraint.decorator.dto';

export class RegisterDto {
  @IsString()
  @IsNotEmpty()
  public name!: string;

  @IsString()
  @IsEmail()
  @IsNotEmpty()
  public email!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  public password!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  @Validate(IsPasswordMatchingConstraint, {
    message: "Passwords doesn't match",
  })
  public passwordRepeat!: string;
}
