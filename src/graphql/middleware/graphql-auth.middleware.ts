import { GraphQLError } from 'graphql';
import type { GraphQLContext } from '../graphql-context.js';

// ----- Authentication ----- //

export function requireAuthentication(context: GraphQLContext): void {
  if (!context.currentUser) {
    throw new GraphQLError('Authentication required.', {
      extensions: {
        code: 'UNAUTHENTICATED',
      },
    });
  }
}

// ----- Authorization ----- //

export function requirePermission(context: GraphQLContext, permission: string): void {
  const currentUser = context.currentUser;

  if (!currentUser) {
    throw new GraphQLError('Authentication required.', {
      extensions: {
        code: 'UNAUTHENTICATED',
      },
    });
  }

  if (!currentUser.permissions.includes(permission)) {
    throw new GraphQLError(
      'You do not have permission to perform this operation.',
      {
        extensions: {
          code: 'FORBIDDEN',
        },
      },
    );
  }
}