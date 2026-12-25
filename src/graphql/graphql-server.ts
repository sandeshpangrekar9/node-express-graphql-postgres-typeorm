import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@as-integrations/express5';
import type { Express } from 'express';
import { schema } from './schema.js';
import { createGraphQLContext, type GraphQLContext } from './graphql-context.js';
import { applyGraphQLDirectives } from './directives/authorization.directives.js';

// ----- Configure GraphQL Server ----- //

export async function configureGraphQL(app: Express): Promise<void> {
  const protectedSchema = applyGraphQLDirectives(schema);

  const server = new ApolloServer<GraphQLContext>({
    schema: protectedSchema,
    includeStacktraceInErrorResponses: false, // Disable stack traces like locations and path in error responses for security reasons
    formatError: (formattedError) => { // Customize error formatting for security reasons
      return {
        message: formattedError.message, // Keep the error message
        extensions: formattedError.extensions ?? {}, // Keep the extensions if available, otherwise provide an empty object
      };
    },
  });

  await server.start();

  app.use(
    '/graphql',
    expressMiddleware(server, {
      context: async ({ req }) => createGraphQLContext(req),
    }),
  );
}
