import { GraphQLError } from 'graphql';
import { QueryFailedError } from 'typeorm';
import { AppDataSource } from '../../database/data-source.js';
import { Permission } from './entities/permission.entity.js';
import { User } from '../users/entities/user.entity.js';
import {
  createPermissionSchema,
  updatePermissionSchema,
  getPermissionsSchema,
  getPermissionByIdSchema,
  deletePermissionSchema,
  validateInput,
} from './permissions.validation.js';

// ----- User Permissions Result ----- //

export interface UserPermissionsResult {
  roleId: number;
  permissions: string[];
}

// ----- Repository ----- //

const permissionRepository = AppDataSource.getRepository(Permission);

// ----- Permissions Service ----- //

export const permissionsService = {

  // ----- Get User Permissions ----- //

  async getUserPermissions(
    userId: number,
  ): Promise<UserPermissionsResult | null> {

    const rows = await AppDataSource
      .getRepository(User)
      .createQueryBuilder('user')
      .innerJoin(
        'user.role',
        'role',
        'role.isActive = :roleIsActive AND role.deletedAt IS NULL',
        {
          roleIsActive: true,
        },
      )
      .leftJoin(
        'role.rolePermissions',
        'rolePermission',
        'rolePermission.deletedAt IS NULL',
      )
      .leftJoin(
        'rolePermission.permission',
        'permission',
        'permission.deletedAt IS NULL',
      )
      .select('role.id', 'roleId')
      .addSelect('permission.permissionName', 'permissionName')
      .where('user.id = :userId', { userId })
      .andWhere('user.isActive = :userIsActive', {
        userIsActive: true,
      })
      .andWhere('user.deletedAt IS NULL')
      .getRawMany<{
        roleId: number;
        permissionName: string | null;
      }>();

    // Reject missing, inactive, or deleted users and roles.
    if (rows.length === 0) {
      return null;
    }

    const firstRow = rows[0];

    if (!firstRow) {
      return null;
    }

    // Return current database role and permissions.
    return {
      roleId: firstRow.roleId,
      permissions: rows
        .map((row) => row.permissionName)
        .filter(
          (permission): permission is string => permission !== null,
        ),
    };
  },

  // ----- Get All Permissions ----- //

  async getPermissions(input: unknown) {
    const { limit, offset } = validateInput(getPermissionsSchema, input);

    const [items, total] = await permissionRepository.findAndCount({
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

  // ----- Get Permission By ID ----- //

  async getPermissionById(input: unknown) {
    const { id } = validateInput(getPermissionByIdSchema, input);

    const permission = await permissionRepository.findOne({
      where: { id },
    });

    if (!permission) {
      throw new GraphQLError('Permission not found.', {
        extensions: { code: 'NOT_FOUND' },
      });
    }

    return permission;
  },

  // ----- Create Permission ----- //

  async createPermission(input: unknown) {
    const data = validateInput(createPermissionSchema, input);

    const permissionName = data.permissionName.trim();

    // Check duplicate permission name.
    const existingPermission = await permissionRepository.findOne({
      where: { permissionName },
      withDeleted: true,
    });

    if (existingPermission) {
      throw new GraphQLError('Permission name already exists.', {
        extensions: { code: 'CONFLICT' },
      });
    }

    // Create permission.
    const permission = permissionRepository.create({
      permissionName,
      description: data.description || null,
    });

    try {
      await permissionRepository.save(permission);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new GraphQLError('Permission name already exists.', {
          extensions: { code: 'CONFLICT' },
        });
      }

      throw error;
    }

    // Return created permission.
    return permissionsService.getPermissionById({
      id: permission.id,
    });
  },

  // ----- Update Permission ----- //

  async updatePermission(idInput: unknown, input: unknown) {
    const { id } = validateInput(getPermissionByIdSchema, idInput);
    const data = validateInput(updatePermissionSchema, input);

    const permission = await permissionRepository.findOne({
      where: { id },
    });

    if (!permission) {
      throw new GraphQLError('Permission not found.', {
        extensions: { code: 'NOT_FOUND' },
      });
    }

    // Check duplicate permission name.
    if (data.permissionName !== undefined) {
      const permissionName = data.permissionName.trim();

      const existingPermission = await permissionRepository.findOne({
        where: { permissionName },
        withDeleted: true,
      });

      if (existingPermission && existingPermission.id !== id) {
        throw new GraphQLError('Permission name already exists.', {
          extensions: { code: 'CONFLICT' },
        });
      }

      permission.permissionName = permissionName;
    }

    // Update permission fields.
    if (data.description !== undefined) {
      permission.description = data.description || null;
    }

    try {
      await permissionRepository.save(permission);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new GraphQLError('Permission name already exists.', {
          extensions: { code: 'CONFLICT' },
        });
      }

      throw error;
    }

    // Return updated permission.
    return permissionsService.getPermissionById({ id });
  },

  // ----- Delete Permission ----- //

  async deletePermission(input: unknown): Promise<boolean> {
    const { id } = validateInput(deletePermissionSchema, input);

    const permission = await permissionRepository.findOne({
      where: { id },
      relations: {
        rolePermissions: true,
      },
    });

    if (!permission) {
      throw new GraphQLError('Permission not found.', {
        extensions: { code: 'NOT_FOUND' },
      });
    }

    // Prevent deleting a permission that is assigned to roles.
    if (permission.rolePermissions.length > 0) {
      throw new GraphQLError(
        'Cannot delete a permission that is assigned to roles.',
        {
          extensions: { code: 'BAD_USER_INPUT' },
        },
      );
    }

    await permissionRepository.softDelete(id);

    return true;
  },
};
