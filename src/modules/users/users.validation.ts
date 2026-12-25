import Joi from 'joi';
import { GraphQLError } from 'graphql';

// ----- Get Users Validation ----- //

export const getUsersSchema = Joi.object({
  limit: Joi.number().integer().min(1).max(100).default(20),
  offset: Joi.number().integer().min(0).default(0),
});

// ----- Get User By ID Validation ----- //

export const getUserByIdSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
});

// ----- Create User Validation ----- //

export const createUserSchema = Joi.object({
  firstName: Joi.string().trim().min(2).max(100).required(),
  lastName: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().trim().email().max(150).required(),
  password: Joi.string().min(8).max(72).required(),
  mobileNumber: Joi.string().trim().max(20).allow(null, ''),
  roleId: Joi.number().integer().positive().required(),
  isActive: Joi.boolean().default(true),
});

// ----- Update User Validation ----- //

export const updateUserSchema = Joi.object({
  firstName: Joi.string().trim().min(2).max(100),
  lastName: Joi.string().trim().min(2).max(100),
  email: Joi.string().trim().email().max(150),
  password: Joi.string().min(8).max(72),
  mobileNumber: Joi.string().trim().max(20).allow(null, ''),
  roleId: Joi.number().integer().positive(),
  isActive: Joi.boolean(),
}).min(1);

// ----- Delete User Validation ----- //

export const deleteUserSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
});

// ----- Common Validation Function ----- //

export function validateInput(
  schema: Joi.ObjectSchema,
  input: unknown,
): any {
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
