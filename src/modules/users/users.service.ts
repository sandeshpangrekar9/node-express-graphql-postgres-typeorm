import { GraphQLError } from 'graphql';
import { QueryFailedError } from 'typeorm';
import bcrypt from 'bcryptjs';
import { appConfig } from '../../config/app.config.js';
import { AppDataSource } from '../../database/data-source.js';
import { User } from './entities/user.entity.js';
import { Role } from '../roles/entities/role.entity.js';
import {
  createUserSchema,
  updateUserSchema,
  getUsersSchema,
  getUserByIdSchema,
  deleteUserSchema,
  validateInput,
} from './users.validation.js';

// ----- Repositories ----- //

const userRepository = AppDataSource.getRepository(User);
const roleRepository = AppDataSource.getRepository(Role);

// ----- Users Service ----- //

export const usersService = {

  // ----- Get All Users ----- //

  async getUsers(input: unknown) {
    const { limit, offset } = validateInput(getUsersSchema, input);

    const [items, total] = await userRepository.findAndCount({
      relations: {
        role: true,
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

  // ----- Get User By ID ----- //

  async getUserById(input: unknown) {
    const { id } = validateInput(getUserByIdSchema, input);

    const user = await userRepository.findOne({
      where: { id },
      relations: {
        role: true,
      },
    });

    if (!user) {
      throw new GraphQLError('User not found.', {
        extensions: { code: 'NOT_FOUND' },
      });
    }

    return user;
  },

  // ----- Create User ----- //

  async createUser(input: unknown) {
    const data = validateInput(createUserSchema, input);

    const email = data.email.toLowerCase();

    // Check duplicate email.
    const existingUser = await userRepository.findOne({
      where: { email },
      withDeleted: true,
    });

    if (existingUser) {
      throw new GraphQLError('Email address already exists.', {
        extensions: { code: 'CONFLICT' },
      });
    }

    // Check role.
    const role = await roleRepository.findOne({
      where: {
        id: data.roleId,
        isActive: true,
      },
    });

    if (!role) {
      throw new GraphQLError(
        'Selected role does not exist or is inactive.',
        {
          extensions: { code: 'BAD_USER_INPUT' },
        },
      );
    }

    // Hash password.
    const hashedPassword = await bcrypt.hash(
      data.password,
      appConfig.bcrypt.saltRounds,
    );

    // Create user.
    const user = userRepository.create({
      firstName: data.firstName,
      lastName: data.lastName,
      email,
      password: hashedPassword,
      mobileNumber: data.mobileNumber || null,
      roleId: data.roleId,
      isActive: data.isActive,
    });

    try {
      await userRepository.save(user);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new GraphQLError('Email address already exists.', {
          extensions: { code: 'CONFLICT' },
        });
      }

      throw error;
    }

    // Return user with role.
    return this.getUserById({ id: user.id });
  },

  // ----- Update User ----- //

  async updateUser(idInput: unknown, input: unknown) {
    const { id } = validateInput(getUserByIdSchema, idInput);
    const data = validateInput(updateUserSchema, input);

    const user = await userRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new GraphQLError('User not found.', {
        extensions: { code: 'NOT_FOUND' },
      });
    }

    // Check duplicate email.
    if (data.email !== undefined) {
      const email = data.email.toLowerCase();

      const existingUser = await userRepository.findOne({
        where: { email },
        withDeleted: true,
      });

      if (existingUser && existingUser.id !== id) {
        throw new GraphQLError('Email address already exists.', {
          extensions: { code: 'CONFLICT' },
        });
      }

      user.email = email;
    }

    // Check role.
    if (data.roleId !== undefined) {
      const role = await roleRepository.findOne({
        where: {
          id: data.roleId,
          isActive: true,
        },
      });

      if (!role) {
        throw new GraphQLError(
          'Selected role does not exist or is inactive.',
          {
            extensions: { code: 'BAD_USER_INPUT' },
          },
        );
      }

      user.roleId = role.id;
    }

    // Update user fields.
    if (data.firstName !== undefined) {
      user.firstName = data.firstName;
    }

    if (data.lastName !== undefined) {
      user.lastName = data.lastName;
    }

    if (data.mobileNumber !== undefined) {
      user.mobileNumber = data.mobileNumber || null;
    }

    if (data.isActive !== undefined) {
      user.isActive = data.isActive;
    }

    if (data.password !== undefined) {
      user.password = await bcrypt.hash(
        data.password,
        appConfig.bcrypt.saltRounds,
      );
    }

    try {
      await userRepository.save(user);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new GraphQLError('Email address already exists.', {
          extensions: { code: 'CONFLICT' },
        });
      }

      throw error;
    }

    // Return updated user with role.
    return this.getUserById({ id });
  },

  // ----- Delete User ----- //

  async deleteUser(input: unknown): Promise<boolean> {
    const { id } = validateInput(deleteUserSchema, input);

    const user = await userRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new GraphQLError('User not found.', {
        extensions: { code: 'NOT_FOUND' },
      });
    }

    await userRepository.softDelete(id);

    return true;
  },
};
