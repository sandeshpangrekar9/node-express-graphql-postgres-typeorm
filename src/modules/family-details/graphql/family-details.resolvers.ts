import type { FamilyDetail } from '../entities/family-detail.entity.js';
import { familyDetailsService } from '../family-details.service.js';
import { SUCCESS_MESSAGES } from '../../../common/constants/messages.js';

// ----- Family Details GraphQL Resolvers ----- //

export const familyDetailsResolvers = {

  // ----- Queries ----- //

  Query: {

    // Get all family details.
    familyDetails: async (
      _parent: unknown,
      args: { limit?: number; offset?: number },
    ) => {
      const data = await familyDetailsService.getFamilyDetails(args);

      return {
        message: data.items.length > 0
          ? SUCCESS_MESSAGES.LIST_RETRIEVED
          : SUCCESS_MESSAGES.NO_RECORDS_FOUND,
        data,
      };
    },

    // Get family detail by ID.
    familyDetail: async (
      _parent: unknown,
      args: { id: string },
    ) => {
      const data = await familyDetailsService.getFamilyDetailById({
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

    // Create family detail.
    createFamilyDetail: async (
      _parent: unknown,
      args: { input: unknown },
    ) => {
      const data = await familyDetailsService.createFamilyDetail(args.input);

      return {
        message: SUCCESS_MESSAGES.CREATED,
        data,
      };
    },

    // Update family detail.
    updateFamilyDetail: async (
      _parent: unknown,
      args: { id: string; input: unknown },
    ) => {
      const data = await familyDetailsService.updateFamilyDetail(
        { id: Number(args.id) },
        args.input,
      );

      return {
        message: SUCCESS_MESSAGES.UPDATED,
        data,
      };
    },

    // Delete family detail.
    deleteFamilyDetail: async (
      _parent: unknown,
      args: { id: string },
    ) => {
      const data = await familyDetailsService.deleteFamilyDetail({
        id: Number(args.id),
      });

      return {
        message: SUCCESS_MESSAGES.DELETED,
        data,
      };
    },
  },

  // ----- Field Resolvers ----- //

  FamilyDetail: {
    createdAt: (familyDetail: FamilyDetail): string =>
      familyDetail.createdAt.toISOString(),

    updatedAt: (familyDetail: FamilyDetail): string =>
      familyDetail.updatedAt.toISOString(),
  },
};