import { GraphQLError } from 'graphql';
import type { User } from '../entities/user.entity.js';
import type { GraphQLContext } from '../../../graphql/graphql-context.js';
import { usersService } from '../users.service.js';
import { SUCCESS_MESSAGES } from '../../../common/constants/messages.js';

// ----- Users GraphQL Resolvers ----- //

export const usersResolvers = {

  // ----- Queries ----- //

  Query: {

    // Get current authenticated user.
    me: async (
      _parent: unknown,
      _args: Record<string, never>,
      context: GraphQLContext,
    ) => {

      if (!context.currentUser) {
        throw new GraphQLError('Authentication required.', {
          extensions: {
            code: 'UNAUTHENTICATED',
          },
        });
      }

      const data = await usersService.getUserById({
        id: context.currentUser.userId,
      });

      return {
        message: SUCCESS_MESSAGES.RETRIEVED,
        data,
      };
    },

    // Get all users.
    users: async (
      _parent: unknown,
      args: {
        limit?: number;
        offset?: number;
      },
    ) => {
      const data = await usersService.getUsers(args);

      return {
        message: data.items.length > 0
          ? SUCCESS_MESSAGES.LIST_RETRIEVED
          : SUCCESS_MESSAGES.NO_RECORDS_FOUND,
        data,
      };
    },

    // Get user by ID.
    user: async (
      _parent: unknown,
      args: {
        id: string;
      },
    ) => {
      const data = await usersService.getUserById({
        id: Number(args.id),
      });

      return {
        message: SUCCESS_MESSAGES.RETRIEVED,
        data,
      };
    },
  },

  // ----- Mutations ----- //

  Mutation: {

    // Create user.
    createUser: async (
      _parent: unknown,
      args: {
        input: unknown;
      },
    ) => {
      const data = await usersService.createUser(args.input);

      return {
        message: SUCCESS_MESSAGES.CREATED,
        data,
      };
    },

    // Update user.
    updateUser: async (
      _parent: unknown,
      args: {
        id: string;
        input: unknown;
      },
    ) => {
      const data = await usersService.updateUser(
        { id: Number(args.id) },
        args.input,
      );

      return {
        message: SUCCESS_MESSAGES.UPDATED,
        data,
      };
    },

    // Delete user.
    deleteUser: async (
      _parent: unknown,
      args: {
        id: string;
      },
    ) => {
      const data = await usersService.deleteUser({
        id: Number(args.id),
      });

      return {
        message: SUCCESS_MESSAGES.DELETED,
        data,
      };
    },
  },

  // ----- User Field Resolvers ----- //

  User: {

    createdAt: (user: User): string => {
      return user.createdAt.toISOString();
    },

    updatedAt: (user: User): string => {
      return user.updatedAt.toISOString();
    },
  },
};