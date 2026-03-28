import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { RoutePolicies } from 'src/auth/enum/route-policies.enum';

export class CreatePessoaDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  nome: string;

  @IsEmail()
  @IsNotEmpty()
  email: string; // Email vai ser o usuário no sistema de autenticação

  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  password: string; // A senha do usuário será convertida em hash

  @IsEnum(RoutePolicies, { each: true })
  routePolicies: RoutePolicies[];
}
