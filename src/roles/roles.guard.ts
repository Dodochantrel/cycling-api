import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from './role.enum';
import { ROLES_KEY } from './roles.decorator';
import { IS_PUBLIC_KEY } from 'src/auth/public';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Bypass pour routes publiques
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    // Rôles explicites via décorateur
    let requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // Politique par défaut selon la méthode si aucun décorateur
    if (!requiredRoles) {
      const req = context.switchToHttp().getRequest();
      const method = (req.method || 'GET').toUpperCase();
      if (method === 'POST' || method === 'PATCH' || method === 'DELETE') {
        requiredRoles = [Role.Admin];
      } else {
        requiredRoles = [Role.User, Role.Admin];
      }
    }

    const { user } = context.switchToHttp().getRequest();
    const roles: Role[] = user?.roles ?? [];
    return requiredRoles.some((role) => roles.includes(role));
  }
}
