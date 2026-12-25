import type { RolePermission } from '../entities/role-permission.entity.js';
import { rolePermissionsService } from '../role-permissions.service.js';
import { SUCCESS_MESSAGES } from '../../../common/constants/messages.js';

// ----- Role Permissions GraphQL Resolvers ----- //

export const rolePermissionsResolvers = {

  // ----- Queries ----- //

  Query: {

    // Get all role permissions.
    rolePermissions: async (
      _parent: unknown,
      args: {
        limit?: number;
        offset?: number;
      },
    ) => {
      const data = await rolePermissionsService.getRolePermissions(args);

      return {
        message: data.items.length > 0
          ? SUCCESS_MESSAGES.LIST_RETRIEVED
          : SUCCESS_MESSAGES.NO_RECORDS_FOUND,
        data,
      };
    },

    // Get role permission by ID.
    rolePermission: async (
      _parent: unknown,
      args: {
        id: string;
      },
    ) => {
      const data = await rolePermissionsService.getRolePermissionById({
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

    // Create role permission.
    createRolePermission: async (
      _parent: unknown,
      args: {
        input: unknown;
      },
    ) => {
      const data = await rolePermissionsService.createRolePermission(args.input);

      return {
        message: SUCCESS_MESSAGES.CREATED,
        data,
      };
    },

    // Update role permission.
    updateRolePermission: async (
      _parent: unknown,
      args: {
        id: string;
        input: unknown;
      },
    ) => {
      const data = await rolePermissionsService.updateRolePermission(
        { id: Number(args.id) },
        args.input,
      );

      return {
        message: SUCCESS_MESSAGES.UPDATED,
        data,
      };
    },

    // Delete role permission.
    deleteRolePermission: async (
      _parent: unknown,
      args: {
        id: string;
      },
    ) => {
      const data = await rolePermissionsService.deleteRolePermission({
        id: Number(args.id),
      });

      return {
        message: SUCCESS_MESSAGES.DELETED,
        data,
      };
    },
  },

  // ----- Role Permission Field Resolvers ----- //

  RolePermission: {
    createdAt: (rolePermission: RolePermission): string => {
      return rolePermission.createdAt.toISOString();
    },

    updatedAt: (rolePermission: RolePermission): string => {
      return rolePermission.updatedAt.toISOString();
    },
  },
};