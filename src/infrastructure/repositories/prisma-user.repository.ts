import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { IUserRepository } from '../../shared/domain/repositories/user.repository.interface';
import { User } from '../../shared/domain/entities/user.entity';
import { UserProfile } from '@prisma/client';

@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      return null;
    }

    return this.toDomainEntity(user);
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return null;
    }

    return this.toDomainEntity(user);
  }

  async save(user: User): Promise<User> {
    const userData = {
      nome: user.nome,
      email: user.email,
      passwordHash: user.passwordHash,
      perfil: user.perfil,
    };

    let savedUser;
    if (user.id) {
      // Update existing user
      savedUser = await this.prisma.user.update({
        where: { id: user.id },
        data: userData,
      });
    } else {
      // Create new user
      savedUser = await this.prisma.user.create({
        data: userData,
      });
    }

    return this.toDomainEntity(savedUser);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.user.delete({
      where: { id },
    });
  }

  async list(): Promise<User[]> {
    const users = await this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return users.map((user) => this.toDomainEntity(user));
  }

  private toDomainEntity(prismaUser: any): User {
    return new User(
      prismaUser.id,
      prismaUser.nome,
      prismaUser.email,
      prismaUser.passwordHash,
      prismaUser.perfil as UserProfile,
      prismaUser.createdAt,
      prismaUser.updatedAt,
    );
  }
}
