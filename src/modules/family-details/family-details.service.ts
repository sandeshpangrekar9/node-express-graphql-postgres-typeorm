import { GraphQLError } from 'graphql';
import { QueryFailedError } from 'typeorm';
import { AppDataSource } from '../../database/data-source.js';
import { FamilyDetail } from './entities/family-detail.entity.js';
import { User } from '../users/entities/user.entity.js';
import {
  getFamilyDetailsSchema,
  getFamilyDetailByIdSchema,
  createFamilyDetailSchema,
  updateFamilyDetailSchema,
  deleteFamilyDetailSchema,
  validateInput,
} from './family-details.validation.js';

// ----- Repositories ----- //

const familyDetailRepository = AppDataSource.getRepository(FamilyDetail);
const userRepository = AppDataSource.getRepository(User);

// ----- Family Details Service ----- //

export const familyDetailsService = {
  // ----- Get All Family Details ----- //

  async getFamilyDetails(input: unknown) {
    const { limit, offset } = validateInput(getFamilyDetailsSchema, input);

    const [items, total] = await familyDetailRepository.findAndCount({
      relations: {
        user: true,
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

  // ----- Get Family Detail By ID ----- //

  async getFamilyDetailById(input: unknown) {
    const { id } = validateInput(getFamilyDetailByIdSchema, input);

    const familyDetail = await familyDetailRepository.findOne({
      where: {
        id,
      },
      relations: {
        user: true,
      },
    });

    if (!familyDetail) {
      throw new GraphQLError('Family detail not found.', {
        extensions: {
          code: 'NOT_FOUND',
        },
      });
    }

    return familyDetail;
  },

  // ----- Create Family Detail ----- //

  async createFamilyDetail(input: unknown) {
    const data = validateInput(createFamilyDetailSchema, input);

    const user = await userRepository.findOne({
      where: {
        id: data.userId,
        isActive: true,
      },
    });

    if (!user) {
      throw new GraphQLError('Selected user does not exist or is inactive.', {
        extensions: {
          code: 'BAD_USER_INPUT',
        },
      });
    }

    const existingFamilyDetail = await familyDetailRepository.findOne({
      where: {
        userId: data.userId,
      },
      withDeleted: true,
    });

    if (existingFamilyDetail) {
      throw new GraphQLError(
        'Family details already exist for this user.',
        {
          extensions: {
            code: 'CONFLICT',
          },
        },
      );
    }

    const familyDetail = familyDetailRepository.create({
      userId: data.userId,
      fatherName: data.fatherName || null,
      motherName: data.motherName || null,
      maritalStatus: data.maritalStatus || null,
    });

    try {
      await familyDetailRepository.save(familyDetail);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error as QueryFailedError & { driverError?: { code?: string } })
          .driverError?.code === '23505'
      ) {
        throw new GraphQLError(
          'Family details already exist for this user.',
          {
            extensions: {
              code: 'CONFLICT',
            },
          },
        );
      }

      throw error;
    }

    return familyDetailsService.getFamilyDetailById({
      id: familyDetail.id,
    });
  },

  // ----- Update Family Detail ----- //

  async updateFamilyDetail(idInput: unknown, input: unknown) {
    const { id } = validateInput(getFamilyDetailByIdSchema, idInput);

    const data = validateInput(updateFamilyDetailSchema, input);

    const familyDetail = await familyDetailRepository.findOne({
      where: {
        id,
      },
    });

    if (!familyDetail) {
      throw new GraphQLError('Family detail not found.', {
        extensions: {
          code: 'NOT_FOUND',
        },
      });
    }

    if (data.userId !== undefined && data.userId !== familyDetail.userId) {
      const user = await userRepository.findOne({
        where: {
          id: data.userId,
          isActive: true,
        },
      });

      if (!user) {
        throw new GraphQLError(
          'Selected user does not exist or is inactive.',
          {
            extensions: {
              code: 'BAD_USER_INPUT',
            },
          },
        );
      }

      const existingFamilyDetail = await familyDetailRepository.findOne({
        where: {
          userId: data.userId,
        },
        withDeleted: true,
      });

      if (existingFamilyDetail) {
        throw new GraphQLError(
          'Family details already exist for this user.',
          {
            extensions: {
              code: 'CONFLICT',
            },
          },
        );
      }

      familyDetail.userId = data.userId;
    }

    if (data.fatherName !== undefined) {
      familyDetail.fatherName = data.fatherName || null;
    }

    if (data.motherName !== undefined) {
      familyDetail.motherName = data.motherName || null;
    }

    if (data.maritalStatus !== undefined) {
      familyDetail.maritalStatus = data.maritalStatus || null;
    }

    try {
      await familyDetailRepository.save(familyDetail);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error as QueryFailedError & { driverError?: { code?: string } })
          .driverError?.code === '23505'
      ) {
        throw new GraphQLError(
          'Family details already exist for this user.',
          {
            extensions: {
              code: 'CONFLICT',
            },
          },
        );
      }

      throw error;
    }

    return familyDetailsService.getFamilyDetailById({
      id,
    });
  },

  // ----- Delete Family Detail ----- //

  async deleteFamilyDetail(input: unknown): Promise<boolean> {
    const { id } = validateInput(deleteFamilyDetailSchema, input);

    const familyDetail = await familyDetailRepository.findOne({
      where: {
        id,
      },
    });

    if (!familyDetail) {
      throw new GraphQLError('Family detail not found.', {
        extensions: {
          code: 'NOT_FOUND',
        },
      });
    }

    await familyDetailRepository.softDelete(id);

    return true;
  },
};