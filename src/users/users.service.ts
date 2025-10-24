import {
  Injectable,
  ConflictException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { Inject } from '@nestjs/common';
import { IUserRepository } from '../shared/domain/repositories/user.repository.interface';
import { User } from '../shared/domain/entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UserProfile } from '@prisma/client';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @Inject('IUserRepository')
    private readonly userRepository: IUserRepository,
  ) {}

  async create(
    createUserDto: CreateUserDto,
    currentUser?: User,
  ): Promise<User> {
    // Check if user already exists
    const existingUser = await this.userRepository.findByEmail(
      createUserDto.email,
    );
    if (existingUser) {
      throw new ConflictException('Email já está em uso');
    }

    // Check if current user can create admin
    if (createUserDto.perfil === UserProfile.ADMIN) {
      if (!currentUser || !currentUser.canCreateAdmin()) {
        throw new ForbiddenException(
          'Apenas administradores podem criar outros administradores',
        );
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(createUserDto.senha, 10);

    // Create user
    const user = User.create(
      createUserDto.nome,
      createUserDto.email,
      hashedPassword,
      createUserDto.perfil || UserProfile.USER,
    );

    return this.userRepository.save(user);
  }

  async findAll(): Promise<User[]> {
    return this.userRepository.list();
  }

  async findOne(id: string): Promise<User> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }
    return user;
  }

  async remove(id: string, currentUser: User): Promise<void> {
    // Check if user exists
    const user = await this.findOne(id);

    // Only admin can delete users
    if (!currentUser.isAdmin()) {
      throw new ForbiddenException(
        'Apenas administradores podem deletar usuários',
      );
    }

    // Prevent admin from deleting themselves
    if (user.id === currentUser.id) {
      throw new ForbiddenException(
        'Não é possível deletar seu próprio usuário',
      );
    }

    await this.userRepository.delete(id);
  }
}
