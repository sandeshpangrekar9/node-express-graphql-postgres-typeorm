import type { Address } from '../entities/address.entity.js';
import { addressesService } from '../addresses.service.js';
import { SUCCESS_MESSAGES } from '../../../common/constants/messages.js';

// ----- Addresses GraphQL Resolvers ----- //

export const addressesResolvers = {

  // ----- Queries ----- //

  Query: {

    // Get all addresses.
    addresses: async (
      _parent: unknown,
      args: {
        limit?: number;
        offset?: number;
      },
    ) => {
      const data = await addressesService.getAddresses(args);

      return {
        message: data.items.length > 0
          ? SUCCESS_MESSAGES.LIST_RETRIEVED
          : SUCCESS_MESSAGES.NO_RECORDS_FOUND,
        data,
      };
    },

    // Get address by ID.
    address: async (
      _parent: unknown,
      args: {
        id: string;
      },
    ) => {
      const data = await addressesService.getAddressById({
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

    // Create address.
    createAddress: async (
      _parent: unknown,
      args: {
        input: unknown;
      },
    ) => {
      const data = await addressesService.createAddress(args.input);

      return {
        message: SUCCESS_MESSAGES.CREATED,
        data,
      };
    },

    // Update address.
    updateAddress: async (
      _parent: unknown,
      args: {
        id: string;
        input: unknown;
      },
    ) => {
      const data = await addressesService.updateAddress(
        { id: Number(args.id) },
        args.input,
      );

      return {
        message: SUCCESS_MESSAGES.UPDATED,
        data,
      };
    },

    // Delete address.
    deleteAddress: async (
      _parent: unknown,
      args: {
        id: string;
      },
    ) => {
      const data = await addressesService.deleteAddress({
        id: Number(args.id),
      });

      return {
        message: SUCCESS_MESSAGES.DELETED,
        data,
      };
    },
  },

  // ----- Address Field Resolvers ----- //

  Address: {
    createdAt: (address: Address): string => {
      return address.createdAt.toISOString();
    },

    updatedAt: (address: Address): string => {
      return address.updatedAt.toISOString();
    },
  },
};