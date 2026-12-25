import type { Role } from '../entities/role.entity.js';
import { rolesService } from '../roles.service.js';
import { SUCCESS_MESSAGES } from '../../../common/constants/messages.js';

// ----- Roles GraphQL Resolvers ----- //

export const rolesResolvers = {

  // ----- Queries ----- //

  Query: {

    // Get all roles.
    roles: async (
      _parent: unknown,
      args: { limit?: number; offset?: number },
    ) => {
      const data = await rolesService.getRoles(args);

      return {
        message: data.items.length > 0
          ? SUCCESS_MESSAGES.LIST_RETRIEVED
          : SUCCESS_MESSAGES.NO_RECORDS_FOUND,
        data,
      };
    },

    // Get role by ID.
    role: async (
      _parent: unknown,
      args: { id: string },
    ) => {
      const data = await rolesService.getRoleById({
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

    // Create role.
    createRole: async (
      _parent: unknown,
      args: { input: unknown },
    ) => {
      const data = await rolesService.createRole(args.input);

      return {
        message: SUCCESS_MESSAGES.CREATED,
        data,
      };
    },

    // Update role.
    updateRole: async (
      _parent: unknown,
      args: { id: string; input: unknown },
    ) => {
      const data = await rolesService.updateRole(
        { id: Number(args.id) },
        args.input,
      );

      return {
        message: SUCCESS_MESSAGES.UPDATED,
        data,
      };
    },

    // Delete role.
    deleteRole: async (
      _parent: unknown,
      args: { id: string },
    ) => {
      const data = await rolesService.deleteRole({
        id: Number(args.id),
      });

      return {
        message: SUCCESS_MESSAGES.DELETED,
        data,
      };
    },
  },

  // ----- Role Field Resolvers ----- //

  Role: {
    createdAt: (role: Role): string => role.createdAt.toISOString(),
    updatedAt: (role: Role): string => role.updatedAt.toISOString(),
  },
};