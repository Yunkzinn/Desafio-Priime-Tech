import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Inject } from '@nestjs/common';
import { IUserRepository } from '../shared/domain/repositories/user.repository.interface';
import { IAccessLogRepository } from '../shared/domain/repositories/access-log.repository.interface';
import { User } from '../shared/domain/entities/user.entity';
import { AccessLog } from '../shared/domain/entities/access-log.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    @Inject('IUserRepository')
    private readonly userRepository: IUserRepository,
    @Inject('IAccessLogRepository')
    private readonly accessLogRepository: IAccessLogRepository,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.userRepository.findByEmail(email);

    if (!user) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      return null;
    }

    return user;
  }

  async login(
    email: string,
    password: string,
    ip: string,
    userAgent?: string,
  ): Promise<{ accessToken: string }> {
    const user = await this.validateUser(email, password);

    if (!user) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.perfil,
    };

    const accessToken = this.jwtService.sign(payload);

    // Create access log
    const accessLog = AccessLog.create(user.id, user.email, ip, userAgent);
    await this.accessLogRepository.create(accessLog);

    return { accessToken };
  }
}
