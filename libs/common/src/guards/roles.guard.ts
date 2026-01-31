import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import { UserRole } from '@app/contracts';
import { ROLES_KEY } from '../constants';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    let user: any;

    // Check if it's a GraphQL context
    try {
      const ctx = GqlExecutionContext.create(context);
      const gqlContext = ctx.getContext();
      if (gqlContext && gqlContext.req) {
        user = gqlContext.req.user;
      }
    } catch {
      // Not a GraphQL context, try HTTP
      const request = context.switchToHttp().getRequest();
      user = request?.user;
    }

    if (!user) {
      return false;
    }

    return requiredRoles.includes(user.role);
  }
}
