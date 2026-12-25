import { defaultFieldResolver, type GraphQLFieldResolver, type GraphQLSchema } from 'graphql';
import { getDirective, mapSchema, MapperKind} from '@graphql-tools/utils';
import type { GraphQLContext } from '../graphql-context.js';
import { requireAuthentication, requirePermission } from '../middleware/graphql-auth.middleware.js';

// ----- Apply Authorization Directives ----- //

export function applyGraphQLDirectives(schema: GraphQLSchema): GraphQLSchema {
  return mapSchema(schema, {
    [MapperKind.OBJECT_FIELD]: (
      fieldConfig,
      fieldName,
      typeName,
    ) => {
      // Apply authorization only to root Query and Mutation fields.
      if (typeName !== 'Query' && typeName !== 'Mutation') {
        return fieldConfig;
      }

      // Allow GraphQL introspection operations.
      if (
        typeName === 'Query' &&
        (fieldName === '__schema' || fieldName === '__type')
      ) {
        return fieldConfig;
      }

      // ----- Get Authorization Directives ----- //

      const publicDirective = getDirective(
        schema,
        fieldConfig,
        'public',
      )?.[0];

      const authenticatedDirective = getDirective(
        schema,
        fieldConfig,
        'authenticated',
      )?.[0];

      const permissionDirective = getDirective(
        schema,
        fieldConfig,
        'hasPermission',
      )?.[0];

      const hasPublic = Boolean(publicDirective);
      const hasAuthenticated = Boolean(authenticatedDirective);
      const hasPermission = Boolean(permissionDirective);

      // ----- Validate Directive Configuration ----- //

      const directiveCount =
        Number(hasPublic) +
        Number(hasAuthenticated) +
        Number(hasPermission);

      if (directiveCount !== 1) {
        throw new Error(
          `GraphQL operation "${typeName}.${fieldName}" must have exactly one authorization directive: @public, @authenticated, or @hasPermission.`,
        );
      }

      const permission = permissionDirective?.permission;

      if (
        hasPermission &&
        (typeof permission !== 'string' || !permission.trim())
      ) {
        throw new Error(
          `Invalid @hasPermission configuration on "${typeName}.${fieldName}".`,
        );
      }

      // ----- Public Operation ----- //

      if (hasPublic) {
        return fieldConfig;
      }

      // ----- Preserve Original Resolver ----- //

      const originalResolver: GraphQLFieldResolver<
        unknown,
        GraphQLContext
      > = fieldConfig.resolve ?? defaultFieldResolver;

      // ----- Apply Authorization ----- //

      fieldConfig.resolve = (
        source,
        args,
        context: GraphQLContext,
        info,
      ) => {
        if (hasAuthenticated) {
          requireAuthentication(context);
        }

        if (hasPermission) {
          requirePermission(context, permission as string);
        }

        return originalResolver(source, args, context, info);
      };

      return fieldConfig;
    },
  });
}