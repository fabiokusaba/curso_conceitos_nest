import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { RecadosService } from './recados.service';
import { CreateRecadoDto } from './dto/create-recado.dto';
import { UpdateRecadoDto } from './dto/update-recado.dto';
import { PaginationDto } from 'src/common/dto/pagination.dto';
import { TokenPayloadParam } from 'src/auth/params/token-payload.param';
import { TokenPayloadDto } from 'src/auth/dto/token-payload.dto';
import { SetRoutePolicy } from 'src/auth/decorators/set-route-policy.decorator';
import { RoutePolicies } from 'src/auth/enum/route-policies.enum';
import { AuthAndPolicyGuard } from 'src/auth/guards/auth-and-policy.guard';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ResponseRecadoDto } from './dto/response-recado.dto';

// CRUD
// Create -> POST -> Criar um recado
// Read -> GET -> Ler todos os recados
// Read -> GET -> Ler apenas um recado
// Update -> PATCH / PUT -> Atualizar um recado
// Delete -> DELETE -> Apagar um recado

// PATCH é utilizado para atualizar dados de um recurso, partes de um objeto
// PUT é utilizado para atualizar um recurso inteiro

// DTO - Data Transfer Object -> Objeto de transferência/transporte de dados
// DTO -> Objeto simples -> descrevendo quais dados vou estar recebendo/enviando
// DTO -> No Nestjs pode ser usado tanto para validar dados quanto transformar dados

@ApiTags('recados')
@Controller('recados')
// @UsePipes(ParseIntIdPipe) // Os pipes são executados antes de todos os métodos do controller
//@UseInterceptors(AddHeaderInterceptor) // Usando o interceptor em todos os métodos do controller
export class RecadosController {
  constructor(
    private readonly recadosService: RecadosService,
    // @Inject(SERVER_NAME)
    // private readonly serverName: string,
    // @Inject(REMOVE_SPACES_REGEX)
    // private readonly removeSpacesRegex: RemoveSpacesRegex,
    // @Inject(ONLY_LOWERCASE_LETTERS_REGEX)
    // private readonly onlyLowerCaseLettersRegex: OnlyLowerCaseLetters,
  ) {}
  // Encontrar todos os recados
  // /recados
  @Get()
  @ApiOperation({ summary: 'Obter todos os recados paginados' })
  @ApiQuery({
    name: 'offset',
    required: false,
    example: 1,
    description: 'Itens a pular',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    example: 10,
    description: 'Limite de itens por página',
  })
  @ApiResponse({
    status: 200,
    description: 'Recados retornados com sucesso.',
    type: [ResponseRecadoDto],
  })
  // @UseInterceptors()
  @SetRoutePolicy(RoutePolicies.FIND_ALL_RECADOS)
  @ApiBearerAuth()
  findAll(@Query() paginationDto: PaginationDto) {
    return this.recadosService.findAll(paginationDto);
  }

  // Encontra um recado
  // /recados/:id
  @Get(':id')
  @UseInterceptors() // Usando o interceptor apenas neste método
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obter um recado específico pelo ID' })
  @ApiParam({ name: 'id', description: 'ID do recado', example: 1 })
  @ApiResponse({
    status: 200,
    description: 'Recado retornado com sucesso',
    type: ResponseRecadoDto,
  })
  @ApiResponse({ status: 404, description: 'Recado não encontrado' })
  findOne(@Param('id') id: number) {
    return this.recadosService.findOne(id) ?? 'Recado não encontrado';
  }

  @UseGuards(AuthAndPolicyGuard)
  @SetRoutePolicy(RoutePolicies.CREATE_RECADO)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @Post()
  @ApiOperation({ summary: 'Criar um novo recado' })
  @ApiResponse({ status: 201, description: 'Recado criado com sucesso' })
  @ApiResponse({
    status: 400,
    description: 'Dados inválidos',
    type: BadRequestException,
    example: new BadRequestException('Error message').getResponse(),
  })
  create(
    @Body() createRecadoDto: CreateRecadoDto,
    @TokenPayloadParam() tokenPayload: TokenPayloadDto,
  ) {
    return this.recadosService.create(createRecadoDto, tokenPayload);
  }

  @UseGuards(AuthAndPolicyGuard)
  @SetRoutePolicy(RoutePolicies.UPDATE_RECADO)
  @ApiBearerAuth()
  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar um recado existente' })
  @ApiParam({ name: 'id', description: 'ID do recado', example: 1 })
  @ApiResponse({ status: 200, description: 'Recado atualizado com sucesso' })
  @ApiResponse({ status: 404, description: 'Recado não encontrado' })
  update(
    @Param('id') id: number,
    @Body() updateRecadoDto: UpdateRecadoDto,
    @TokenPayloadParam() tokenPayload: TokenPayloadDto,
  ) {
    return this.recadosService.update(id, updateRecadoDto, tokenPayload);
  }

  @UseGuards(AuthAndPolicyGuard)
  @SetRoutePolicy(RoutePolicies.DELETE_RECADO)
  @ApiBearerAuth()
  @Delete(':id')
  @ApiOperation({ summary: 'Remover um recado existente' })
  @ApiParam({ name: 'id', description: 'ID do recado', example: 1 })
  @ApiResponse({ status: 200, description: 'Recado removido com sucesso' })
  @ApiResponse({ status: 404, description: 'Recado não encontrado' })
  remove(
    @Param('id') id: number,
    @TokenPayloadParam() tokenPayload: TokenPayloadDto,
  ) {
    return this.recadosService.remove(id, tokenPayload);
  }
}
