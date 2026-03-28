import { IsEmail } from 'class-validator';
import { RoutePolicies } from 'src/auth/enum/route-policies.enum';
import { Recado } from 'src/recados/entities/recado.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class Pessoa {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  nome: string;

  @Column({ length: 100, unique: true })
  @IsEmail()
  email: string;

  @Column({ length: 255 })
  passwordHash: string;

  // Uma pessoa pode ter enviado muitos recados com o seu ID atrelado em 'de' (campo na entidade Recado)
  @OneToMany(() => Recado, (recado) => recado.de)
  recadosEnviados: Recado[];

  // Uma pessoa pode ter recebido muitos recados com o seu ID atrelado em 'para' (campo na entidade Recado)
  @OneToMany(() => Recado, (recado) => recado.para)
  recadosRecebidos: Recado[];

  @Column({ default: true })
  active: boolean;

  @Column({ type: 'simple-array', default: [] })
  routePolicies: RoutePolicies[];

  @Column({ default: '' })
  picture: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
