import { GraphQLError } from 'graphql';
import { QueryFailedError } from 'typeorm';
import { AppDataSource } from '../../database/data-source.js';
import { RolePermission } from './entities/role-permission.entity.js';
import { Role } from '../roles/entities/role.entity.js';
import { Permission } from '../permissions/entities/permission.entity.js';
import {
  createRolePermissionSchema,
  updateRolePermissionSchema,
  getRolePermissionsSchema,
  getRolePermissionByIdSchema,
  deleteRolePermissionSchema,
  validateInput,
} from './role-permissions.validation.js';

// ----- Repositories ----- //

const rolePermissionRepository = AppDataSource.getRepository(RolePermission);
const roleRepository = AppDataSource.getRepository(Role);
const permissionRepository = AppDataSource.getRepository(Permission);

// ----- Role Permissions Service ----- //

export const rolePermissionsService = {

  // ----- Get All Role Permissions ----- //

  async getRolePermissions(input: unknown) {
    const { limit, offset } = validateInput(
      getRolePermissionsSchema,
      input,
    );

    const [items, total] = await rolePermissionRepository.findAndCount({
      relations: {
        role: true,
        permission: true,
      },
      order: {
        createdAt: 'DESC',
        id: 'DESC',
      },
      take: limit,
      skip: offset,
    });

    return {
      items,
      total,
      limit,
      offset,
    };
  },

  // ----- Get Role Permission By ID ----- //

  async getRolePermissionById(input: unknown) {
    const { id } = validateInput(getRolePermissionByIdSchema, input);

    const rolePermission = await rolePermissionRepository.findOne({
      where: { id },
      relations: {
        role: true,
        permission: true,
      },
    });

    if (!rolePermission) {
      throw new GraphQLError('Role permission not found.', {
        extensions: { code: 'NOT_FOUND' },
      });
    }

    return rolePermission;
  },

  // ----- Create Role Permission ----- //

  async createRolePermission(input: unknown) {
    const data = validateInput(createRolePermissionSchema, input);

    // Check whether role exists and is active.
    const role = await roleRepository.findOne({
      where: {
        id: data.roleId,
        isActive: true,
      },
    });

    if (!role) {
      throw new GraphQLError('Role not found or inactive.', {
        extensions: { code: 'BAD_USER_INPUT' },
      });
    }

    // Check whether permission exists.
    const permission = await permissionRepository.findOne({
      where: { id: data.permissionId },
    });

    if (!permission) {
      throw new GraphQLError('Permission not found.', {
        extensions: { code: 'BAD_USER_INPUT' },
      });
    }

    // Atomically create or restore role permission.
    const result = (await AppDataSource.query(
      `
        INSERT INTO "role_permissions" (
          "role_id",
          "permission_id",
          "created_at",
          "updated_at",
          "deleted_at"
        )
        VALUES (
          $1,
          $2,
          CURRENT_TIMESTAMP,
          CURRENT_TIMESTAMP,
          NULL
        )
        ON CONFLICT ("role_id", "permission_id")
        DO UPDATE SET
          "deleted_at" = NULL,
          "updated_at" = CURRENT_TIMESTAMP
        WHERE "role_permissions"."deleted_at" IS NOT NULL
        RETURNING "id"
      `,
      [data.roleId, data.permissionId],
    )) as Array<{ id: number }>;

    // No returned row means the assignment already exists and is active.
    if (!result[0]) {
      throw new GraphQLError(
        'This permission is already assigned to the role.',
        {
          extensions: { code: 'CONFLICT' },
        },
      );
    }

    // Return created or restored role permission.
    return rolePermissionsService.getRolePermissionById({
      id: result[0].id,
    });
  },

  // ----- Update Role Permission ----- //

  async updateRolePermission(idInput: unknown, input: unknown) {
    const { id } = validateInput(getRolePermissionByIdSchema, idInput);
    const data = validateInput(updateRolePermissionSchema, input);

    const rolePermission = await rolePermissionRepository.findOne({
      where: { id },
      relations: {
        role: true,
        permission: true,
      },
    });

    if (!rolePermission) {
      throw new GraphQLError('Role permission not found.', {
        extensions: { code: 'NOT_FOUND' },
      });
    }

    const roleId = data.roleId ?? rolePermission.roleId;
    const permissionId = data.permissionId ?? rolePermission.permissionId;

    // Check whether role exists and is active.
    if (data.roleId !== undefined) {
      const role = await roleRepository.findOne({
        where: {
          id: roleId,
          isActive: true,
        },
      });

      if (!role) {
        throw new GraphQLError('Role not found or inactive.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }
    }

    // Check whether permission exists.
    if (data.permissionId !== undefined) {
      const permission = await permissionRepository.findOne({
        where: { id: permissionId },
      });

      if (!permission) {
        throw new GraphQLError('Permission not found.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }
    }

    // Check duplicate assignment.
    if (
      roleId !== rolePermission.roleId ||
      permissionId !== rolePermission.permissionId
    ) {
      const existingRolePermission = await rolePermissionRepository.findOne({
        where: {
          roleId,
          permissionId,
        },
        withDeleted: true,
      });

      if (existingRolePermission && existingRolePermission.id !== id) {
        throw new GraphQLError(
          'This permission is already assigned to the role.',
          {
            extensions: { code: 'CONFLICT' },
          },
        );
      }
    }

    // Update role permission fields.
    rolePermission.roleId = roleId;
    rolePermission.permissionId = permissionId;

    try {
      await rolePermissionRepository.save(rolePermission);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new GraphQLError(
          'This permission is already assigned to the role.',
          {
            extensions: { code: 'CONFLICT' },
          },
        );
      }

      throw error;
    }

    // Return updated role permission.
    return rolePermissionsService.getRolePermissionById({ id });
  },

  // ----- Delete Role Permission ----- //

  async deleteRolePermission(input: unknown): Promise<boolean> {
    const { id } = validateInput(deleteRolePermissionSchema, input);

    const rolePermission = await rolePermissionRepository.findOne({
      where: { id },
    });

    if (!rolePermission) {
      throw new GraphQLError('Role permission not found.', {
        extensions: { code: 'NOT_FOUND' },
      });
    }

    await rolePermissionRepository.softDelete(id);

    return true;
  },
};