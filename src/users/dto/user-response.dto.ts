import { ApiProperty } from '@nestjs/swagger';
import { UserProfile } from '@prisma/client';

export class UserResponseDto {
  @ApiProperty({
    description: 'ID único do usuário',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Nome do usuário',
    example: 'João Silva',
  })
  nome: string;

  @ApiProperty({
    description: 'Email do usuário',
    example: 'joao@example.com',
  })
  email: string;

  @ApiProperty({
    description: 'Perfil do usuário',
    enum: UserProfile,
    example: UserProfile.USER,
  })
  perfil: UserProfile;

  @ApiProperty({
    description: 'Data de criação',
    example: '2023-12-01T10:00:00.000Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Data de atualização',
    example: '2023-12-01T10:00:00.000Z',
  })
  updatedAt: Date;
}
