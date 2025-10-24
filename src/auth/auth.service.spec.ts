import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { IUserRepository } from '../shared/domain/repositories/user.repository.interface';
import { IAccessLogRepository } from '../shared/domain/repositories/access-log.repository.interface';
import { User } from '../shared/domain/entities/user.entity';
import { AccessLog } from '../shared/domain/entities/access-log.entity';
import { UserProfile } from '@prisma/client';

describe('AuthService', () => {
  let service: AuthService;
  let userRepository: jest.Mocked<IUserRepository>;
  let accessLogRepository: jest.Mocked<IAccessLogRepository>;
  let jwtService: jest.Mocked<JwtService>;

  const mockUser = new User(
    'user-id',
    'Test User',
    'test@example.com',
    'hashed-password',
    UserProfile.USER,
    new Date(),
    new Date(),
  );

  beforeEach(async () => {
    const mockUserRepository = {
      findByEmail: jest.fn(),
      findById: jest.fn(),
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

    service = module.get<AuthService>(AuthService);
    userRepository = module.get('IUserRepository');
    accessLogRepository = module.get('IAccessLogRepository');
    jwtService = module.get(JwtService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('validateUser', () => {
    it('should return user when credentials are valid', async () => {
      // Arrange
      const email = 'test@example.com';
      const password = 'password123';
      const hashedPassword = await bcrypt.hash(password, 10);

      const user = new User(
        'user-id',
        'Test User',
        email,
        hashedPassword,
        UserProfile.USER,
        new Date(),
        new Date(),
      );

      userRepository.findByEmail.mockResolvedValue(user);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);

      // Act
      const result = await service.validateUser(email, password);

      // Assert
      expect(result).toEqual(user);
      expect(userRepository.findByEmail).toHaveBeenCalledWith(email);
    });

    it('should return null when user does not exist', async () => {
      // Arrange
      const email = 'nonexistent@example.com';
      const password = 'password123';

      userRepository.findByEmail.mockResolvedValue(null);

      // Act
      const result = await service.validateUser(email, password);

      // Assert
      expect(result).toBeNull();
      expect(userRepository.findByEmail).toHaveBeenCalledWith(email);
    });

    it('should return null when password is invalid', async () => {
      // Arrange
      const email = 'test@example.com';
      const password = 'wrongpassword';

      userRepository.findByEmail.mockResolvedValue(mockUser);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(false as never);

      // Act
      const result = await service.validateUser(email, password);

      // Assert
      expect(result).toBeNull();
      expect(userRepository.findByEmail).toHaveBeenCalledWith(email);
    });
  });

  describe('login', () => {
    it('should return access token and create access log when login is successful', async () => {
      // Arrange
      const email = 'test@example.com';
      const password = 'password123';
      const hashedPassword = await bcrypt.hash(password, 10);

      const user = new User(
        'user-id',
        'Test User',
        email,
        hashedPassword,
        UserProfile.USER,
        new Date(),
        new Date(),
      );

      const accessToken = 'jwt-token';
      const ip = '127.0.0.1';
      const userAgent = 'Mozilla/5.0...';

      userRepository.findByEmail.mockResolvedValue(user);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);
      jwtService.sign.mockReturnValue(accessToken);

      const mockAccessLog = AccessLog.create(user.id, email, ip, userAgent);
      accessLogRepository.create.mockResolvedValue(mockAccessLog);

      // Act
      const result = await service.login(email, password, ip, userAgent);

      // Assert
      expect(result).toEqual({ accessToken });
      expect(jwtService.sign).toHaveBeenCalledWith({
        sub: user.id,
        email: user.email,
        role: user.perfil,
      });
      expect(accessLogRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: user.id,
          email: user.email,
          ip,
          userAgent,
        }),
      );
    });

    it('should throw UnauthorizedException when credentials are invalid', async () => {
      // Arrange
      const email = 'test@example.com';
      const password = 'wrongpassword';
      const ip = '127.0.0.1';
      const userAgent = 'Mozilla/5.0...';

      userRepository.findByEmail.mockResolvedValue(mockUser);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(false as never);

      // Act & Assert
      await expect(
        service.login(email, password, ip, userAgent),
      ).rejects.toThrow('Credenciais inválidas');
    });

    it('should throw UnauthorizedException when user does not exist', async () => {
      // Arrange
      const email = 'nonexistent@example.com';
      const password = 'password123';
      const ip = '127.0.0.1';
      const userAgent = 'Mozilla/5.0...';

      userRepository.findByEmail.mockResolvedValue(null);

      // Act & Assert
      await expect(
        service.login(email, password, ip, userAgent),
      ).rejects.toThrow('Credenciais inválidas');
    });
  });
});
