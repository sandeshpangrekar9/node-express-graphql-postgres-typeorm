import Joi from 'joi';
import { GraphQLError } from 'graphql';

// ----- Get Addresses Validation ----- //

export const getAddressesSchema = Joi.object({
  limit: Joi.number().integer().min(1).max(100).default(20),
  offset: Joi.number().integer().min(0).default(0),
});

// ----- Get Address By ID Validation ----- //

export const getAddressByIdSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
});

// ----- Create Address Validation ----- //

export const createAddressSchema = Joi.object({
  userId: Joi.number().integer().positive().required(),
  addressLine1: Joi.string().trim().min(2).max(255).required(),
  addressLine2: Joi.string().trim().max(255).allow(null, ''),
  city: Joi.string().trim().min(2).max(100).required(),
  state: Joi.string().trim().min(2).max(100).required(),
  country: Joi.string().trim().min(2).max(100).required(),
  postalCode: Joi.string().trim().min(2).max(20).required(),
});

// ----- Update Address Validation ----- //

export const updateAddressSchema = Joi.object({
  userId: Joi.number().integer().positive(),
  addressLine1: Joi.string().trim().min(2).max(255),
  addressLine2: Joi.string().trim().max(255).allow(null, ''),
  city: Joi.string().trim().min(2).max(100),
  state: Joi.string().trim().min(2).max(100),
  country: Joi.string().trim().min(2).max(100),
  postalCode: Joi.string().trim().min(2).max(20),
}).min(1);

// ----- Delete Address Validation ----- //

export const deleteAddressSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
});

// ----- Validate Input ----- //

export function validateInput(schema: Joi.ObjectSchema, input: unknown): any {
  const { error, value } = schema.validate(input, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    throw new GraphQLError(
      error.details.map((detail) => detail.message).join(', '),
      {
        extensions: {
          code: 'BAD_USER_INPUT',
        },
      },
    );
  }

  return value;
}