// Essa classe não é para ser instanciada/usada por isso o uso do 'abstract', é uma classe contrato que vai ser
// implementada por outra classe depois
export abstract class HashingService {
  // O método recebe uma senha e retorna uma senha criptografada
  abstract hash(password: string): Promise<string>;

  // O método recebe uma senha crua e uma senha criptografada e faz a comparação entre elas para verificar se as senhas
  // são iguais
  abstract compare(password: string, passwordHash: string): Promise<boolean>;
}
