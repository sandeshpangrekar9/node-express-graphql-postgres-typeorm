import type { Permission } from '../entities/permission.entity.js';
import { permissionsService } from '../permissions.service.js';
import { SUCCESS_MESSAGES } from '../../../common/constants/messages.js';

// ----- Permissions GraphQL Resolvers ----- //

export const permissionsResolvers = {

  // ----- Queries ----- //

  Query: {

    // Get all permissions.
    permissions: async (
      _parent: unknown,
      args: {
        limit?: number;
        offset?: number;
      },
    ) => {
      const data = await permissionsService.getPermissions(args);

      return {
        message: data.items.length > 0
          ? SUCCESS_MESSAGES.LIST_RETRIEVED
          : SUCCESS_MESSAGES.NO_RECORDS_FOUND,
        data,
      };
    },

    // Get permission by ID.
    permission: async (
      _parent: unknown,
      args: {
        id: string;
      },
    ) => {
      const data = await permissionsService.getPermissionById({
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

    // Create permission.
    createPermission: async (
      _parent: unknown,
      args: {
        input: unknown;
      },
    ) => {
      const data = await permissionsService.createPermission(args.input);

      return {
        message: SUCCESS_MESSAGES.CREATED,
        data,
      };
    },

    // Update permission.
    updatePermission: async (
      _parent: unknown,
      args: {
        id: string;
        input: unknown;
      },
    ) => {
      const data = await permissionsService.updatePermission(
        { id: Number(args.id) },
        args.input,
      );

      return {
        message: SUCCESS_MESSAGES.UPDATED,
        data,
      };
    },

    // Delete permission.
    deletePermission: async (
      _parent: unknown,
      args: {
        id: string;
      },
    ) => {
      const data = await permissionsService.deletePermission({
        id: Number(args.id),
      });

      return {
        message: SUCCESS_MESSAGES.DELETED,
        data,
      };
    },
  },

  // ----- Permission Field Resolvers ----- //

  Permission: {
    createdAt: (permission: Permission): string => {
      return permission.createdAt.toISOString();
    },

    updatedAt: (permission: Permission): string => {
      return permission.updatedAt.toISOString();
    },
  },
};