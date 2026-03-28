/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { PessoasService } from './pessoas.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Pessoa } from './entities/pessoa.entity';
import { HashingService } from '../auth/hashing/hashing.service';
import { Repository } from 'typeorm';
import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { CreatePessoaDto } from './dto/create-pessoa.dto';
import { UpdatePessoaDto } from './dto/update-pessoa.dto';
import { TokenPayloadDto } from '../auth/dto/token-payload.dto';
import { RoutePolicies } from '../auth/enum/route-policies.enum';

describe('PessoasService', () => {
  let service: PessoasService;
  let repository: Repository<Pessoa>;
  let hashingService: HashingService;

  const mockPessoaRepository = {
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findOneBy: jest.fn(),
    preload: jest.fn(),
    remove: jest.fn(),
  };

  const mockHashingService = {
    hash: jest.fn(),
    compare: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PessoasService,
        {
          provide: getRepositoryToken(Pessoa),
          useValue: mockPessoaRepository,
        },
        {
          provide: HashingService,
          useValue: mockHashingService,
        },
      ],
    }).compile();

    service = module.get<PessoasService>(PessoasService);
    repository = module.get<Repository<Pessoa>>(getRepositoryToken(Pessoa));
    hashingService = module.get<HashingService>(HashingService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createPessoaDto: CreatePessoaDto = {
      nome: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      routePolicies: [RoutePolicies.USER],
    };

    it('should create a new person successfully', async () => {
      const passwordHash = 'hashedPassword';
      const savedPessoa = {
        id: 1,
        ...createPessoaDto,
        passwordHash,
      };

      mockHashingService.hash.mockResolvedValue(passwordHash);
      mockPessoaRepository.save.mockResolvedValue(savedPessoa);

      const result = await service.create(createPessoaDto);

      expect(hashingService.hash).toHaveBeenCalledWith(
        createPessoaDto.password,
      );
      expect(repository.save).toHaveBeenCalledWith({
        nome: createPessoaDto.nome,
        passwordHash: passwordHash,
        email: createPessoaDto.email,
        routePolicies: createPessoaDto.routePolicies,
      });
      expect(result).toEqual(savedPessoa);
    });

    it('should throw ConflictException if email already exists (Postgres error 23505)', async () => {
      mockHashingService.hash.mockResolvedValue('hashedPassword');

      const error = { code: '23505' };
      mockPessoaRepository.save.mockRejectedValue(error);

      await expect(service.create(createPessoaDto)).rejects.toThrow(
        ConflictException,
      );
      await expect(service.create(createPessoaDto)).rejects.toThrow(
        'Email já cadastrado',
      );
    });
  });

  describe('findAll', () => {
    const basePessoa = (overrides: Partial<Pessoa> = {}): Pessoa => ({
      id: 1,
      nome: 'Jane Doe',
      email: 'jane@example.com',
      passwordHash: 'hash',
      recadosEnviados: [],
      recadosRecebidos: [],
      active: true,
      routePolicies: [RoutePolicies.USER],
      picture: '',
      createdAt: new Date(),
      updatedAt: new Date(),
      ...overrides,
    });

    it('should return all people from the repository', async () => {
      const pessoas: Pessoa[] = [
        basePessoa({ id: 1, email: 'a@example.com' }),
        basePessoa({ id: 2, nome: 'Bob', email: 'b@example.com' }),
      ];
      mockPessoaRepository.find.mockResolvedValue(pessoas);

      const result = await service.findAll();

      expect(repository.find).toHaveBeenCalledWith();
      expect(result).toEqual(pessoas);
    });

    it('should return an empty array when there are no people', async () => {
      mockPessoaRepository.find.mockResolvedValue([]);

      const result = await service.findAll();

      expect(repository.find).toHaveBeenCalledWith();
      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return the person when found', async () => {
      const id = 1;
      const pessoa: Pessoa = {
        id,
        nome: 'Jane Doe',
        email: 'jane@example.com',
        passwordHash: 'hash',
        recadosEnviados: [],
        recadosRecebidos: [],
        active: true,
        routePolicies: [RoutePolicies.USER],
        picture: '',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPessoaRepository.findOneBy.mockResolvedValue(pessoa);

      const result = await service.findOne(id);

      expect(repository.findOneBy).toHaveBeenCalledWith({ id });
      expect(result).toEqual(pessoa);
    });

    it('should throw NotFoundException when person does not exist', async () => {
      const id = 999;
      mockPessoaRepository.findOneBy.mockResolvedValue(null);

      await expect(service.findOne(id)).rejects.toThrow(NotFoundException);
      await expect(service.findOne(id)).rejects.toThrow(
        'Pessoa não encontrada',
      );
      expect(repository.findOneBy).toHaveBeenCalledWith({ id });
    });
  });

  describe('update', () => {
    const id = 1;
    const tokenPayload: TokenPayloadDto = {
      sub: 1,
      email: 'jane@example.com',
      iat: 1,
      exp: 2,
      aud: 'aud',
      iss: 'iss',
    };

    const makePessoa = (overrides: Partial<Pessoa> = {}): Pessoa => ({
      id: 1,
      nome: 'Jane Doe',
      email: 'jane@example.com',
      passwordHash: 'hash',
      recadosEnviados: [],
      recadosRecebidos: [],
      active: true,
      routePolicies: [RoutePolicies.USER],
      picture: '',
      createdAt: new Date(),
      updatedAt: new Date(),
      ...overrides,
    });

    it('should update nome and save when user updates own profile', async () => {
      const updatePessoaDto: UpdatePessoaDto = { nome: 'Jane Updated' };
      const preloaded = makePessoa({ nome: 'Jane Updated' });

      mockPessoaRepository.preload.mockResolvedValue(preloaded);
      mockPessoaRepository.save.mockResolvedValue(preloaded);

      const result = await service.update(id, updatePessoaDto, tokenPayload);

      expect(hashingService.hash).not.toHaveBeenCalled();
      expect(repository.preload).toHaveBeenCalledWith({
        id,
        nome: 'Jane Updated',
      });
      expect(repository.save).toHaveBeenCalledWith(preloaded);
      expect(result).toEqual(preloaded);
    });

    it('should hash password and pass passwordHash to preload when password is provided', async () => {
      const newHash = 'newHashedPassword';
      const updatePessoaDto: UpdatePessoaDto = {
        nome: 'Jane',
        password: 'new-secret',
      };
      const preloaded = makePessoa({ nome: 'Jane', passwordHash: newHash });

      mockHashingService.hash.mockResolvedValue(newHash);
      mockPessoaRepository.preload.mockResolvedValue(preloaded);
      mockPessoaRepository.save.mockResolvedValue(preloaded);

      await service.update(id, updatePessoaDto, tokenPayload);

      expect(hashingService.hash).toHaveBeenCalledWith('new-secret');
      expect(repository.preload).toHaveBeenCalledWith({
        id,
        nome: 'Jane',
        passwordHash: newHash,
      });
      expect(repository.save).toHaveBeenCalledWith(preloaded);
    });

    it('should throw NotFoundException when preload returns no entity', async () => {
      mockPessoaRepository.preload.mockResolvedValue(null);

      await expect(
        service.update(id, { nome: 'X' }, tokenPayload),
      ).rejects.toThrow(NotFoundException);
      await expect(
        service.update(id, { nome: 'X' }, tokenPayload),
      ).rejects.toThrow('Pessoa não encontrada');
      expect(repository.save).not.toHaveBeenCalled();
    });

    it('should throw ForbiddenException when updating another user profile', async () => {
      const otherId = 2;
      const otherPessoa = makePessoa({ id: otherId, nome: 'Other' });
      mockPessoaRepository.preload.mockResolvedValue(otherPessoa);

      await expect(
        service.update(otherId, { nome: 'Hacked' }, tokenPayload),
      ).rejects.toThrow(ForbiddenException);
      await expect(
        service.update(otherId, { nome: 'Hacked' }, tokenPayload),
      ).rejects.toThrow('Proibido atualizar dados de outras pessoas.');
      expect(repository.save).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    const tokenPayload: TokenPayloadDto = {
      sub: 1,
      email: 'jane@example.com',
      iat: 1,
      exp: 2,
      aud: 'aud',
      iss: 'iss',
    };

    const makePessoa = (overrides: Partial<Pessoa> = {}): Pessoa => ({
      id: 1,
      nome: 'Jane Doe',
      email: 'jane@example.com',
      passwordHash: 'hash',
      recadosEnviados: [],
      recadosRecebidos: [],
      active: true,
      routePolicies: [RoutePolicies.USER],
      picture: '',
      createdAt: new Date(),
      updatedAt: new Date(),
      ...overrides,
    });

    it('should remove and return the person when user deletes own profile', async () => {
      const id = 1;
      const pessoa = makePessoa({ id });
      mockPessoaRepository.findOne.mockResolvedValue(pessoa);
      mockPessoaRepository.remove.mockResolvedValue(pessoa);

      const result = await service.remove(id, tokenPayload);

      expect(repository.findOne).toHaveBeenCalledWith({ where: { id } });
      expect(repository.remove).toHaveBeenCalledWith(pessoa);
      expect(result).toEqual(pessoa);
    });

    it('should throw NotFoundException when person does not exist', async () => {
      const id = 999;
      mockPessoaRepository.findOne.mockResolvedValue(null);

      await expect(service.remove(id, tokenPayload)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.remove(id, tokenPayload)).rejects.toThrow(
        'Pessoa não encontrada',
      );
      expect(repository.remove).not.toHaveBeenCalled();
    });

    it('should throw ForbiddenException when removing another person', async () => {
      const otherId = 2;
      const otherPessoa = makePessoa({ id: otherId });
      mockPessoaRepository.findOne.mockResolvedValue(otherPessoa);

      await expect(service.remove(otherId, tokenPayload)).rejects.toThrow(
        ForbiddenException,
      );
      await expect(service.remove(otherId, tokenPayload)).rejects.toThrow(
        'Proibido remover dados de outra pessoa.',
      );
      expect(repository.remove).not.toHaveBeenCalled();
    });
  });
});
