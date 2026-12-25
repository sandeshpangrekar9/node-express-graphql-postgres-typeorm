import { GraphQLError } from 'graphql';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { SignOptions } from 'jsonwebtoken';
import { appConfig } from '../../config/app.config.js';
import { AppDataSource } from '../../database/data-source.js';
import { User } from '../users/entities/user.entity.js';
import { loginSchema,validateInput } from './auth.validation.js';

// ----- Repository ----- //

const userRepository = AppDataSource.getRepository(User);

// ----- Roles Service ----- //

export const authService = {

  // ----- Login ----- //

  async login(input: unknown) {
    const data = validateInput(loginSchema, input);

    const email = data.email.toLowerCase();

    // Find user with password and role.
    const user = await userRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .leftJoinAndSelect('user.role', 'role')
      .where('user.email = :email', { email })
      .getOne();

    if (!user) {
      throw new GraphQLError('Invalid email or password.', {
        extensions: { code: 'UNAUTHENTICATED' },
      });
    }

    // Verify password.
    const isPasswordValid = await bcrypt.compare(
      data.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new GraphQLError('Invalid email or password.', {
        extensions: { code: 'UNAUTHENTICATED' },
      });
    }

    // Check user status.
    if (!user.isActive) {
      throw new GraphQLError('Your account is inactive.', {
        extensions: { code: 'FORBIDDEN' },
      });
    }

    // Check role status.
    if (!user.role || !user.role.isActive) {
      throw new GraphQLError('Your assigned role is inactive.', {
        extensions: { code: 'FORBIDDEN' },
      });
    }

    // Validate JWT secret.
    const jwtSecret = appConfig.jwt.secret;

    if (!jwtSecret) {
      throw new Error('JWT_SECRET is not configured.');
    }

    // Generate access token.
    const expiresIn = appConfig.jwt.expiresIn as NonNullable<SignOptions['expiresIn']>;

    const accessToken = jwt.sign(
      {
        userId: user.id,
        roleId: user.roleId,
      },
      jwtSecret,
      {
        expiresIn,
      },
    );

    // Return authentication response.
    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: appConfig.jwt.expiresIn,
      user,
    };
  },
};