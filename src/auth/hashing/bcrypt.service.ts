import * as bcrypt from 'bcryptjs';
import { HashingService } from './hashing.service';

// Classe que vai extender a nossa classe abstrata 'HashingService' e implementar os seus métodos
// Esse padrão é muito utilizado na Orientação a Objetos que é utilizar o tipo 'HashingService' para você trocar a
// implementação, caso você precise trocar a implementação 'BcryptService' para outro serviço qualquer você não tem
// dificuldade em trocar essa classe
// Princípio do Aberto-Fechado (Open-closed Principle) -> manter o software aberto para modificação, mas sem ter que
// vir alterar o código anteriormente escrito
export class BcryptService extends HashingService {
  async hash(password: string): Promise<string> {
    const salt = await bcrypt.genSalt();
    return bcrypt.hash(password, salt); // Gera um hash
  }

  async compare(password: string, passwordHash: string): Promise<boolean> {
    return bcrypt.compare(password, passwordHash); // true === logado
  }
}
