import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuditService } from './audit.service';
import { AccessLogResponseDto } from './dto/access-log-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserProfile } from '@prisma/client';

@ApiTags('Audit')
@Controller('audit')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserProfile.ADMIN)
@ApiBearerAuth()
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get('logs')
  @ApiOperation({ summary: 'Listar logs de acesso (apenas admin)' })
  @ApiResponse({
    status: 200,
    description: 'Lista de logs de acesso',
    type: [AccessLogResponseDto],
  })
  @ApiResponse({
    status: 403,
    description: 'Acesso negado',
  })
  async findAll(): Promise<AccessLogResponseDto[]> {
    const logs = await this.auditService.findAll();
    return logs.map((log) => this.toResponseDto(log));
  }

  private toResponseDto(log: any): AccessLogResponseDto {
    return {
      id: log.id,
      userId: log.userId,
      email: log.email,
      ip: log.ip,
      userAgent: log.userAgent,
      timestamp: log.timestamp,
    };
  }
}
