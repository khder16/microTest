import { SetMetadata } from '@nestjs/common';
import { UserRole } from '@app/contracts';
import { ROLES_KEY } from '../constants';

export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
