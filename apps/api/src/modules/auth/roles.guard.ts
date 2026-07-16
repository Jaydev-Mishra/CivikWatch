import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext) {
    const roles = this.reflector.getAllAndOverride<
      Array<'ADMIN' | 'MODERATOR'>
    >(ROLES_KEY, [context.getHandler(), context.getClass()]);

    if (!roles || roles.length === 0) return true;

    const request = context.switchToHttp().getRequest<{
      user?: { role?: 'ADMIN' | 'MODERATOR' };
    }>();

    const role = request.user?.role;
    return role ? roles.includes(role) : false;
  }
}
