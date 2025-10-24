import { SetMetadata } from '@nestjs/common';
import { UserProfile } from '@prisma/client';

export const Roles = (...roles: UserProfile[]) => SetMetadata('roles', roles);
