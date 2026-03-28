import { Pessoa } from 'src/pessoas/entities/pessoa.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class Recado {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  texto: string;

  // Relacionamento Many-to-One significa que muitos recados (tabela recados) podem estar relacionados
  // com apenas uma pessoa (tabela pessoas) (emissor)
  // CASCADE: Quando uma pessoa for excluída, seus recados também serão excluídos
  @ManyToOne(() => Pessoa, { onDelete: 'CASCADE', onUpdate: 'CASCADE' })
  @JoinColumn({ name: 'de' }) // Especifica a coluna 'de' que armazena o ID da pessoa que enviou o recado
  de: Pessoa;

  // Muitos recados podem ser enviados para uma única pessoa (destinatário)
  // CASCADE: Quando uma pessoa for excluída, seus recados também serão excluídos
  @ManyToOne(() => Pessoa, { onDelete: 'CASCADE', onUpdate: 'CASCADE' })
  @JoinColumn({ name: 'para' }) // Especifica a coluna 'para' que armazena o ID da pessoa que receberá o recado
  para: Pessoa;

  @Column({ type: 'boolean', default: false })
  lido: boolean;

  @Column()
  data: Date;

  @CreateDateColumn()
  createdAt?: Date;

  @UpdateDateColumn()
  updatedAt?: Date;
}
