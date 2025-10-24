import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/infrastructure/database/prisma.service';
import * as bcrypt from 'bcrypt';
import { UserProfile } from '@prisma/client';

describe('Auth (e2e)', () => {
  let app: INestApplication;
  let prismaService: PrismaService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    prismaService = moduleFixture.get<PrismaService>(PrismaService);

    await app.init();
  });

  beforeEach(async () => {
    // Clean database before each test
    await prismaService.accessLog.deleteMany();
    await prismaService.user.deleteMany();

    // Create test users
    const hashedPassword = await bcrypt.hash('password123', 10);

    await prismaService.user.create({
      data: {
        nome: 'Test User',
        email: 'user@example.com',
        passwordHash: hashedPassword,
        perfil: UserProfile.USER,
      },
    });

    const adminHashedPassword = await bcrypt.hash('admin123', 10);
    await prismaService.user.create({
      data: {
        nome: 'Admin User',
        email: 'admin@example.com',
        passwordHash: adminHashedPassword,
        perfil: UserProfile.ADMIN,
      },
    });
  });

  afterAll(async () => {
    await prismaService.$disconnect();
    await app.close();
  });

  describe('/auth/login (POST)', () => {
    it('should return access token for valid credentials', async () => {
      const loginData = {
        email: 'user@example.com',
        senha: 'password123',
      };

      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginData)
        .expect(200);

      expect(response.body).toHaveProperty('accessToken');
      expect(typeof response.body.accessToken).toBe('string');

      // Verify access log was created
      const accessLogs = await prismaService.accessLog.findMany({
        where: { email: 'user@example.com' },
      });
      expect(accessLogs).toHaveLength(1);
      expect(accessLogs[0].email).toBe('user@example.com');
    });

    it('should return 401 for invalid credentials', async () => {
      const loginData = {
        email: 'user@example.com',
        senha: 'wrongpassword',
      };

      await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginData)
        .expect(401);

      // Verify no access log was created
      const accessLogs = await prismaService.accessLog.findMany({
        where: { email: 'user@example.com' },
      });
      expect(accessLogs).toHaveLength(0);
    });

    it('should return 401 for non-existent user', async () => {
      const loginData = {
        email: 'nonexistent@example.com',
        senha: 'password123',
      };

      await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginData)
        .expect(401);
    });

    it('should return 400 for invalid email format', async () => {
      const loginData = {
        email: 'invalid-email',
        senha: 'password123',
      };

      await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginData)
        .expect(400);
    });

    it('should return 400 for missing required fields', async () => {
      const loginData = {
        email: 'user@example.com',
        // missing senha
      };

      await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginData)
        .expect(400);
    });
  });

  describe('/users (GET)', () => {
    it('should return 401 when no token is provided', async () => {
      await request(app.getHttpServer()).get('/users').expect(401);
    });

    it('should return 403 when user is not admin', async () => {
      // Login as regular user
      const loginResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'user@example.com',
          senha: 'password123',
        });

      const token = loginResponse.body.accessToken;

      // Try to access admin-only endpoint
      await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${token}`)
        .expect(403);
    });

    it('should return users list when admin token is provided', async () => {
      // Login as admin
      const loginResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'admin@example.com',
          senha: 'admin123',
        });

      const token = loginResponse.body.accessToken;

      // Access admin-only endpoint
      const response = await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);

      // Verify user data structure
      const user = response.body[0];
      expect(user).toHaveProperty('id');
      expect(user).toHaveProperty('nome');
      expect(user).toHaveProperty('email');
      expect(user).toHaveProperty('perfil');
      expect(user).not.toHaveProperty('passwordHash'); // Password should not be exposed
    });
  });
});
