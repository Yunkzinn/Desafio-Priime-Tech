import { ApiProperty } from '@nestjs/swagger';

export class AccessLogResponseDto {
  @ApiProperty({
    description: 'ID único do log',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'ID do usuário',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  userId: string;

  @ApiProperty({
    description: 'Email do usuário',
    example: 'user@example.com',
  })
  email: string;

  @ApiProperty({
    description: 'Endereço IP',
    example: '192.168.1.1',
  })
  ip: string;

  @ApiProperty({
    description: 'User Agent',
    example: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    required: false,
  })
  userAgent?: string;

  @ApiProperty({
    description: 'Data e hora do acesso',
    example: '2023-12-01T10:00:00.000Z',
  })
  timestamp: Date;
}
