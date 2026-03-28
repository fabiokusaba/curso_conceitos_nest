import { RegexProtocol } from './regex.protocol';

export class OnlyLowerCaseLetters implements RegexProtocol {
  execute(str: string): string {
    return str.replace(/[^a-z]/g, ''); // Mantém somente lower case dentro da expressão regular
  }
}
