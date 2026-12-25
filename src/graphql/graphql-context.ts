import jwt from 'jsonwebtoken';
import type { Request } from 'express';
import type { JwtPayload } from 'jsonwebtoken';
import { appConfig } from '../config/app.config.js';
import { permissionsService } from '../modules/permissions/permissions.service.js';

// ----- Authenticated User ----- //

export interface AuthenticatedUser {
  userId: number;
  roleId: number;
  permissions: string[];
}

// ----- GraphQL Context ----- //

export interface GraphQLContext {
  currentUser: AuthenticatedUser | null;
}

// ----- Create GraphQL Context ----- //

export async function createGraphQLContext(request: Request): Promise<GraphQLContext> {
  const authorization = request.headers.authorization;

  // Allow unauthenticated requests.
  if (!authorization) {
    return { currentUser: null };
  }

  // Validate Bearer token format.
  const [tokenType, token, ...extraParts] = authorization.trim().split(/\s+/);

  if (tokenType !== 'Bearer' || !token || extraParts.length > 0) {
    return { currentUser: null };
  }

  // Validate JWT secret.
  if (!appConfig.jwt.secret) {
    throw new Error('JWT_SECRET is not configured.');
  }

  let payload: JwtPayload;

  // Verify JWT.
  try {
    const decoded = jwt.verify(token, appConfig.jwt.secret);

    if (
      typeof decoded === 'string' ||
      !Number.isInteger(decoded.userId) ||
      decoded.userId <= 0 ||
      !Number.isInteger(decoded.roleId) ||
      decoded.roleId <= 0
    ) {
      return { currentUser: null };
    }

    payload = decoded as JwtPayload;
  } catch {
    return { currentUser: null };
  }

  const userId = payload.userId as number;

  // Load current database role and permissions once per request.
  const userPermissions = await permissionsService.getUserPermissions(userId);

  // Reject inactive, deleted, or unavailable users and roles.
  if (!userPermissions) {
    return { currentUser: null };
  }

  return {
    currentUser: {
      userId,
      roleId: userPermissions.roleId,
      permissions: userPermissions.permissions,
    },
  };
}
