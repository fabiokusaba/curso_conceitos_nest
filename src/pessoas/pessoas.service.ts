/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreatePessoaDto } from './dto/create-pessoa.dto';
import { UpdatePessoaDto } from './dto/update-pessoa.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Pessoa } from './entities/pessoa.entity';
import { Repository } from 'typeorm';
import { HashingService } from '../auth/hashing/hashing.service';
import { TokenPayloadDto } from 'src/auth/dto/token-payload.dto';
import * as path from 'path';
import * as fs from 'fs/promises';
import { randomUUID } from 'crypto';

@Injectable()
export class PessoasService {
  constructor(
    @InjectRepository(Pessoa)
    private readonly pessoaRepository: Repository<Pessoa>,
    // Por 'HashingService' ser um módulo global apenas precisamos colocar no nosso módulo raiz 'app' para conseguirmos
    // utilizar ele
    private readonly hashingService: HashingService,
  ) {}

  async create(createPessoaDto: CreatePessoaDto) {
    try {
      const passwordHash = await this.hashingService.hash(
        createPessoaDto.password,
      );

      const pessoaData = {
        nome: createPessoaDto.nome,
        passwordHash: passwordHash,
        email: createPessoaDto.email,
        routePolicies: createPessoaDto.routePolicies,
      };

      const novaPessoa = await this.pessoaRepository.save(pessoaData);

      return novaPessoa;
    } catch (error) {
      if (error.code === '23505') {
        throw new ConflictException('Email já cadastrado');
      }
    }
  }

  async findAll() {
    const pessoas = await this.pessoaRepository.find();
    return pessoas;
  }

  async findOne(id: number) {
    const pessoa = await this.pessoaRepository.findOneBy({ id });

    if (!pessoa) {
      throw new NotFoundException('Pessoa não encontrada');
    }

    return pessoa;
  }

  async update(
    id: number,
    updatePessoaDto: UpdatePessoaDto,
    tokenPayload: TokenPayloadDto,
  ) {
    const dadosPessoa = {
      nome: updatePessoaDto?.nome,
    };

    // Verificando se o usuário enviou uma nova senha para ser atualizada
    if (updatePessoaDto?.password) {
      // Gerar o hash da nova senha
      const passwordHash = await this.hashingService.hash(
        updatePessoaDto.password,
      );

      // Atualizando a senha do usuário
      dadosPessoa['passwordHash'] = passwordHash;
    }

    // Pré-seleciona a pessoa na base de dados
    const pessoa = await this.pessoaRepository.preload({ id, ...dadosPessoa });

    // Caso a pessoa não exista lançamos um erro
    if (!pessoa) {
      throw new NotFoundException('Pessoa não encontrada');
    }

    // Verificando se a pessoa que está tentando atualizar os dados é a mesma que está logada na aplicação
    if (pessoa.id !== tokenPayload.sub) {
      // Pessoa logada != pessoa que está sendo atualizada -> lançamos uma exceção
      throw new ForbiddenException(
        'Proibido atualizar dados de outras pessoas.',
      );
    }

    // Caso exista, atualizamos os dados
    await this.pessoaRepository.save(pessoa);

    return pessoa;
  }

  async remove(id: number, tokenPayload: TokenPayloadDto) {
    const pessoa = await this.pessoaRepository.findOne({ where: { id } });

    if (!pessoa) {
      throw new NotFoundException('Pessoa não encontrada');
    }

    if (pessoa.id !== tokenPayload.sub) {
      throw new ForbiddenException('Proibido remover dados de outra pessoa.');
    }

    await this.pessoaRepository.remove(pessoa);

    return pessoa;
  }

  async uploadPhoto(file: Express.Multer.File, tokenPayload: TokenPayloadDto) {
    if (file.size < 1024) {
      throw new BadRequestException(
        'Tamanho do arquivo muito pequeno ou inválido.',
      );
    }

    const pessoa = await this.findOne(tokenPayload.sub);

    const fileExtension = path
      .extname(file.originalname)
      .toLowerCase()
      .substring(1);
    const fileName = `${randomUUID()}-${tokenPayload.sub}.${fileExtension}`;
    const fileFullPath = path.resolve(process.cwd(), 'pictures', fileName);

    await fs.writeFile(fileFullPath, file.buffer);

    pessoa.picture = fileName;
    await this.pessoaRepository.save(pessoa);

    return pessoa;
  }
}
