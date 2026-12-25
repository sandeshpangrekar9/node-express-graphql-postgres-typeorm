import { GraphQLError } from 'graphql';
import { QueryFailedError } from 'typeorm';
import { AppDataSource } from '../../database/data-source.js';
import { Role } from './entities/role.entity.js';
import {
  createRoleSchema,
  updateRoleSchema,
  getRolesSchema,
  getRoleByIdSchema,
  deleteRoleSchema,
  validateInput,
} from './roles.validation.js';

// ----- Repository ----- //

const roleRepository = AppDataSource.getRepository(Role);

// ----- Roles Service ----- //

export const rolesService = {

  // ----- Get All Roles ----- //

  async getRoles(input: unknown) {
    const { limit, offset } = validateInput(getRolesSchema, input);

    const [items, total] = await roleRepository.findAndCount({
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

  // ----- Get Role By ID ----- //

  async getRoleById(input: unknown) {
    const { id } = validateInput(getRoleByIdSchema, input);

    const role = await roleRepository.findOne({
      where: { id },
    });

    if (!role) {
      throw new GraphQLError('Role not found.', {
        extensions: { code: 'NOT_FOUND' },
      });
    }

    return role;
  },

  // ----- Create Role ----- //

  async createRole(input: unknown) {
    const data = validateInput(createRoleSchema, input);

    const roleName = data.roleName.trim();

    // Check duplicate role name.
    const existingRole = await roleRepository.findOne({
      where: { roleName },
      withDeleted: true,
    });

    if (existingRole) {
      throw new GraphQLError('Role name already exists.', {
        extensions: { code: 'CONFLICT' },
      });
    }

    // Create role.
    const role = roleRepository.create({
      roleName,
      description: data.description || null,
      isActive: data.isActive,
    });

    try {
      await roleRepository.save(role);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new GraphQLError('Role name already exists.', {
          extensions: { code: 'CONFLICT' },
        });
      }

      throw error;
    }

    // Return created role.
    return rolesService.getRoleById({ id: role.id });
  },

  // ----- Update Role ----- //

  async updateRole(idInput: unknown, input: unknown) {
    const { id } = validateInput(getRoleByIdSchema, idInput);
    const data = validateInput(updateRoleSchema, input);

    const role = await roleRepository.findOne({
      where: { id },
    });

    if (!role) {
      throw new GraphQLError('Role not found.', {
        extensions: { code: 'NOT_FOUND' },
      });
    }

    // Check duplicate role name.
    if (data.roleName !== undefined) {
      const roleName = data.roleName.trim();

      const existingRole = await roleRepository.findOne({
        where: { roleName },
        withDeleted: true,
      });

      if (existingRole && existingRole.id !== id) {
        throw new GraphQLError('Role name already exists.', {
          extensions: { code: 'CONFLICT' },
        });
      }

      role.roleName = roleName;
    }

    // Update role fields.
    if (data.description !== undefined) {
      role.description = data.description || null;
    }

    if (data.isActive !== undefined) {
      role.isActive = data.isActive;
    }

    try {
      await roleRepository.save(role);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new GraphQLError('Role name already exists.', {
          extensions: { code: 'CONFLICT' },
        });
      }

      throw error;
    }

    // Return updated role.
    return rolesService.getRoleById({ id });
  },

  // ----- Delete Role ----- //

  async deleteRole(input: unknown): Promise<boolean> {
    const { id } = validateInput(deleteRoleSchema, input);

    const role = await roleRepository.findOne({
      where: { id },
      relations: {
        users: true,
      },
    });

    if (!role) {
      throw new GraphQLError('Role not found.', {
        extensions: { code: 'NOT_FOUND' },
      });
    }

    // Prevent deleting a role assigned to users.
    if (role.users.length > 0) {
      throw new GraphQLError(
        'Cannot delete a role that is assigned to users.',
        {
          extensions: { code: 'BAD_USER_INPUT' },
        },
      );
    }

    await roleRepository.softDelete(id);

    return true;
  },
};
