import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from '../src/auth/auth.service';
import { UsersService } from '../src/users/users.service';
import { IUserRepository } from '../src/shared/domain/repositories/user.repository.interface';
import { IAccessLogRepository } from '../src/shared/domain/repositories/access-log.repository.interface';
import { User } from '../src/shared/domain/entities/user.entity';
import { AccessLog } from '../src/shared/domain/entities/access-log.entity';
import { UserProfile } from '@prisma/client';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

describe('Integration Tests', () => {
  let authService: AuthService;
  let usersService: UsersService;
  let userRepository: jest.Mocked<IUserRepository>;
  let accessLogRepository: jest.Mocked<IAccessLogRepository>;
  let jwtService: jest.Mocked<JwtService>;

  beforeAll(async () => {
    const mockUserRepository = {
      findById: jest.fn(),
      findByEmail: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
      list: jest.fn(),
    };

    const mockAccessLogRepository = {
      create: jest.fn(),
      listByUser: jest.fn(),
      listAll: jest.fn(),
    };

    const mockJwtService = {
      sign: jest.fn(),
      verify: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        UsersService,
        {
          provide: 'IUserRepository',
          useValue: mockUserRepository,
        },
        {
          provide: 'IAccessLogRepository',
          useValue: mockAccessLogRepository,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
    usersService = module.get<UsersService>(UsersService);
    userRepository = module.get('IUserRepository');
    accessLogRepository = module.get('IAccessLogRepository');
    jwtService = module.get(JwtService);
  });

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  describe('Auth Service Integration', () => {
    it('should login successfully and create access log', async () => {
      // Mock user
      const mockUser = new User(
        'user-id',
        'Test User',
        'user@example.com',
        'hashed-password',
        UserProfile.USER,
        new Date(),
        new Date(),
      );

      // Mock repository responses
      userRepository.findByEmail.mockResolvedValue(mockUser);
      jwtService.sign.mockReturnValue('mock-jwt-token');
      accessLogRepository.create.mockResolvedValue(
        AccessLog.create(
          'user-id',
          'user@example.com',
          '127.0.0.1',
          'test-agent',
        ),
      );

      // Mock bcrypt
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);

      // Test login
      const result = await authService.login(
        'user@example.com',
        'password123',
        '127.0.0.1',
        'test-agent',
      );

      expect(result).toHaveProperty('accessToken');
      expect(result.accessToken).toBe('mock-jwt-token');
      expect(userRepository.findByEmail).toHaveBeenCalledWith(
        'user@example.com',
      );
      expect(accessLogRepository.create).toHaveBeenCalled();
    });

    it('should fail login with invalid credentials', async () => {
      // Mock user
      const mockUser = new User(
        'user-id',
        'Test User',
        'user@example.com',
        'hashed-password',
        UserProfile.USER,
        new Date(),
        new Date(),
      );

      userRepository.findByEmail.mockResolvedValue(mockUser);

      // Mock bcrypt to return false
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(false as never);

      // Test invalid login
      await expect(
        authService.login(
          'user@example.com',
          'wrongpassword',
          '127.0.0.1',
          'test-agent',
        ),
      ).rejects.toThrow('Credenciais inválidas');

      expect(accessLogRepository.create).not.toHaveBeenCalled();
    });

    it('should fail login for non-existent user', async () => {
      userRepository.findByEmail.mockResolvedValue(null);

      await expect(
        authService.login(
          'nonexistent@example.com',
          'password123',
          '127.0.0.1',
          'test-agent',
        ),
      ).rejects.toThrow('Credenciais inválidas');

      expect(accessLogRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('Users Service Integration', () => {
    it('should create user successfully', async () => {
      const createUserDto = {
        nome: 'Test User',
        email: 'user@example.com',
        senha: 'password123',
        perfil: UserProfile.USER,
      };

      const mockUser = new User(
        'user-id',
        'Test User',
        'user@example.com',
        'hashed-password',
        UserProfile.USER,
        new Date(),
        new Date(),
      );

      userRepository.findByEmail.mockResolvedValue(null); // User doesn't exist
      userRepository.save.mockResolvedValue(mockUser);

      const user = await usersService.create(createUserDto);

      expect(user).toHaveProperty('id');
      expect(user.nome).toBe('Test User');
      expect(user.email).toBe('user@example.com');
      expect(user.perfil).toBe(UserProfile.USER);
      expect(userRepository.findByEmail).toHaveBeenCalledWith(
        'user@example.com',
      );
      expect(userRepository.save).toHaveBeenCalled();
    });

    it('should list all users', async () => {
      const mockUsers = [
        new User(
          'id1',
          'User 1',
          'user1@example.com',
          'hash1',
          UserProfile.USER,
          new Date(),
          new Date(),
        ),
        new User(
          'id2',
          'User 2',
          'user2@example.com',
          'hash2',
          UserProfile.ADMIN,
          new Date(),
          new Date(),
        ),
      ];

      userRepository.list.mockResolvedValue(mockUsers);

      const users = await usersService.findAll();

      expect(Array.isArray(users)).toBe(true);
      expect(users.length).toBe(2);
      expect(users[0]).toHaveProperty('id');
      expect(users[0]).toHaveProperty('nome');
      expect(users[0]).toHaveProperty('email');
      expect(users[0]).toHaveProperty('perfil');
      expect(userRepository.list).toHaveBeenCalled();
    });

    it('should find user by id', async () => {
      const mockUser = new User(
        'user-id',
        'Test User',
        'user@example.com',
        'hashed-password',
        UserProfile.USER,
        new Date(),
        new Date(),
      );

      userRepository.findById.mockResolvedValue(mockUser);

      const user = await usersService.findOne('user-id');

      expect(user.id).toBe('user-id');
      expect(user.nome).toBe('Test User');
      expect(user.email).toBe('user@example.com');
      expect(userRepository.findById).toHaveBeenCalledWith('user-id');
    });

    it('should throw error for non-existent user', async () => {
      userRepository.findById.mockResolvedValue(null);

      await expect(usersService.findOne('non-existent-id')).rejects.toThrow(
        'Usuário não encontrado',
      );

      expect(userRepository.findById).toHaveBeenCalledWith('non-existent-id');
    });
  });

  describe('Service Integration', () => {
    it('should integrate auth and users services correctly', async () => {
      // Mock user creation
      const mockUser = new User(
        'user-id',
        'Test User',
        'user@example.com',
        'hashed-password',
        UserProfile.USER,
        new Date(),
        new Date(),
      );

      // Mock user creation flow
      userRepository.findByEmail.mockResolvedValue(null); // User doesn't exist
      userRepository.save.mockResolvedValue(mockUser);

      const createUserDto = {
        nome: 'Test User',
        email: 'user@example.com',
        senha: 'password123',
        perfil: UserProfile.USER,
      };

      const createdUser = await usersService.create(createUserDto);
      expect(createdUser.email).toBe('user@example.com');

      // Mock login flow
      userRepository.findByEmail.mockResolvedValue(mockUser);
      jwtService.sign.mockReturnValue('mock-jwt-token');
      accessLogRepository.create.mockResolvedValue(
        AccessLog.create(
          'user-id',
          'user@example.com',
          '127.0.0.1',
          'test-agent',
        ),
      );

      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);

      const loginResult = await authService.login(
        'user@example.com',
        'password123',
        '127.0.0.1',
        'test-agent',
      );

      expect(loginResult.accessToken).toBe('mock-jwt-token');
      expect(accessLogRepository.create).toHaveBeenCalled();
    });
  });
});
