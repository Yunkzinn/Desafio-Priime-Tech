import { UserProfile } from '@prisma/client';

export class User {
  constructor(
    public readonly id: string,
    public readonly nome: string,
    public readonly email: string,
    public readonly passwordHash: string,
    public readonly perfil: UserProfile,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}

  static create(
    nome: string,
    email: string,
    passwordHash: string,
    perfil: UserProfile = UserProfile.USER,
  ): User {
    const now = new Date();
    return new User(
      '', // Will be set by repository
      nome,
      email,
      passwordHash,
      perfil,
      now,
      now,
    );
  }

  isAdmin(): boolean {
    return this.perfil === UserProfile.ADMIN;
  }

  canCreateAdmin(): boolean {
    return this.isAdmin();
  }
}
