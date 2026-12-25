import { GraphQLError } from 'graphql';
import { AppDataSource } from '../../database/data-source.js';
import { Address } from './entities/address.entity.js';
import { User } from '../users/entities/user.entity.js';
import {
  createAddressSchema,
  updateAddressSchema,
  getAddressesSchema,
  getAddressByIdSchema,
  deleteAddressSchema,
  validateInput,
} from './addresses.validation.js';

// ----- Repositories ----- //

const addressRepository = AppDataSource.getRepository(Address);
const userRepository = AppDataSource.getRepository(User);

// ----- Addresses Service ----- //

export const addressesService = {

  // ----- Get All Addresses ----- //

  async getAddresses(input: unknown) {
    const { limit, offset } = validateInput(getAddressesSchema, input);

    const [items, total] = await addressRepository.findAndCount({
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

  // ----- Get Address By ID ----- //

  async getAddressById(input: unknown) {
    const { id } = validateInput(getAddressByIdSchema, input);

    const address = await addressRepository.findOne({
      where: { id },
      relations: {
        user: true,
      },
    });

    if (!address) {
      throw new GraphQLError('Address not found.', {
        extensions: { code: 'NOT_FOUND' },
      });
    }

    return address;
  },

  // ----- Create Address ----- //

  async createAddress(input: unknown) {
    const data = validateInput(createAddressSchema, input);

    // Check user.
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
          extensions: { code: 'BAD_USER_INPUT' },
        },
      );
    }

    // Create address.
    const address = addressRepository.create({
      userId: data.userId,
      addressLine1: data.addressLine1,
      addressLine2: data.addressLine2 || null,
      city: data.city,
      state: data.state,
      country: data.country,
      postalCode: data.postalCode,
    });

    await addressRepository.save(address);

    // Return address with user.
    return addressesService.getAddressById({
      id: address.id,
    });
  },

  // ----- Update Address ----- //

  async updateAddress(idInput: unknown, input: unknown) {
    const { id } = validateInput(getAddressByIdSchema, idInput);
    const data = validateInput(updateAddressSchema, input);

    const address = await addressRepository.findOne({
      where: { id },
    });

    if (!address) {
      throw new GraphQLError('Address not found.', {
        extensions: { code: 'NOT_FOUND' },
      });
    }

    // Check user.
    if (data.userId !== undefined) {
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
            extensions: { code: 'BAD_USER_INPUT' },
          },
        );
      }

      address.userId = user.id;
    }

    // Update address fields.
    if (data.addressLine1 !== undefined) {
      address.addressLine1 = data.addressLine1;
    }

    if (data.addressLine2 !== undefined) {
      address.addressLine2 = data.addressLine2 || null;
    }

    if (data.city !== undefined) {
      address.city = data.city;
    }

    if (data.state !== undefined) {
      address.state = data.state;
    }

    if (data.country !== undefined) {
      address.country = data.country;
    }

    if (data.postalCode !== undefined) {
      address.postalCode = data.postalCode;
    }

    await addressRepository.save(address);

    // Return updated address with user.
    return addressesService.getAddressById({ id });
  },

  // ----- Delete Address ----- //

  async deleteAddress(input: unknown): Promise<boolean> {
    const { id } = validateInput(deleteAddressSchema, input);

    const address = await addressRepository.findOne({
      where: { id },
    });

    if (!address) {
      throw new GraphQLError('Address not found.', {
        extensions: { code: 'NOT_FOUND' },
      });
    }

    await addressRepository.softDelete(id);

    return true;
  },
};