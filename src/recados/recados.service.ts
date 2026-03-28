import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Recado } from './entities/recado.entity';
import { CreateRecadoDto } from './dto/create-recado.dto';
import { UpdateRecadoDto } from './dto/update-recado.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PessoasService } from 'src/pessoas/pessoas.service';
import { PaginationDto } from 'src/common/dto/pagination.dto';
import { TokenPayloadDto } from 'src/auth/dto/token-payload.dto';
import { EmailService } from 'src/email/email.service';
import { ResponseRecadoDto } from './dto/response-recado.dto';

@Injectable()
export class RecadosService {
  constructor(
    @InjectRepository(Recado)
    private readonly recadoRepository: Repository<Recado>,
    private readonly pessoasService: PessoasService,
    private readonly emailService: EmailService,
  ) {}

  async findAll(paginationDto?: PaginationDto): Promise<ResponseRecadoDto[]> {
    const { limit = 10, offset = 0 } = paginationDto ?? {};

    const recados = await this.recadoRepository.find({
      // A paginação é a combinação do limit (quantos itens são exibidos por página) e o offset (quantos itens que são
      // pulados na consulta que estou fazendo)
      take: limit, // Quantos registros vão ser exibidos (por página)
      skip: offset, // Quantos registros vão ser pulados (para ir para a próxima página)
      relations: ['de', 'para'],
      select: {
        de: {
          id: true,
          nome: true,
        },
        para: {
          id: true,
          nome: true,
        },
      },
    });
    return recados;
  }

  async findOne(id: number): Promise<ResponseRecadoDto> {
    const recado = await this.recadoRepository.findOne({
      where: { id },
      relations: ['de', 'para'],
      select: {
        de: {
          id: true,
          nome: true,
        },
        para: {
          id: true,
          nome: true,
        },
      },
    });

    if (recado) {
      return recado;
    }

    // throw new HttpException('Recado não encontrado.', HttpStatus.NOT_FOUND);
    throw new NotFoundException('Recado não encontrado.');
  }

  async create(
    createRecadoDto: CreateRecadoDto,
    tokenPayload: TokenPayloadDto,
  ): Promise<ResponseRecadoDto> {
    // Encontrar a pessoa que está enviando o recado
    const emissor = await this.pessoasService.findOne(tokenPayload.sub);

    // Encontrar a pessoa que está recebendo o recado
    const destinatario = await this.pessoasService.findOne(
      createRecadoDto.para,
    );

    const novoRecado = {
      texto: createRecadoDto.texto,
      de: emissor,
      para: destinatario,
      lido: false,
      data: new Date(),
    };

    const recado = this.recadoRepository.create(novoRecado);
    await this.recadoRepository.save(recado);

    await this.emailService.sendEmail(
      destinatario.email,
      `Você recebeu um recado de "${emissor.nome}" <${emissor.email}>`,
      createRecadoDto.texto,
    );

    return {
      ...recado,
      de: {
        id: recado.de.id,
        nome: recado.de.nome,
      },
      para: {
        id: recado.para.id,
        nome: recado.para.nome,
      },
    };
  }

  async update(
    id: number,
    updateRecadoDto: UpdateRecadoDto,
    tokenPayload: TokenPayloadDto,
  ): Promise<ResponseRecadoDto> {
    const recado = await this.findOne(id);

    // Verificando se quem está atualizando o recado é o mesmo que está logado na aplicação
    if (recado.de.id !== tokenPayload.sub) {
      // Pessoa que está atualizando o recado != Pessoa que está logada -> lançamos uma exceção
      throw new ForbiddenException(
        'Você não pode atualizar um recado de outra pessoa.',
      );
    }

    // Caso o campo não venha no DTO, mantém o valor original
    recado.texto = updateRecadoDto?.texto ?? recado.texto;
    recado.lido = updateRecadoDto?.lido ?? recado.lido;

    await this.recadoRepository.save(recado);

    return recado;
  }

  async remove(
    id: number,
    tokenPayload: TokenPayloadDto,
  ): Promise<ResponseRecadoDto> {
    const recado = await this.findOne(id);

    if (!recado) {
      throw new NotFoundException('Recado não encontrado.');
    }

    if (recado.de.id !== tokenPayload.sub) {
      throw new ForbiddenException(
        'Você não pode remover o recado de outra pessoa.',
      );
    }

    await this.recadoRepository.delete(recado.id);
    return recado;
  }
}
