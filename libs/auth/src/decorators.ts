import { SetMetadata } from '@nestjs/common';
import { Permission } from '@acme/data';

export const PERMISSIONS_KEY = 'permissions';
export const RequirePermissions = (...permissions: Permission[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);
