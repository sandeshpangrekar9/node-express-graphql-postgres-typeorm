import Joi from 'joi';
import { GraphQLError } from 'graphql';

// ----- Get Roles Validation ----- //

export const getRolesSchema = Joi.object({
  limit: Joi.number().integer().min(1).max(100).default(20),
  offset: Joi.number().integer().min(0).default(0),
});

// ----- Get Role By ID Validation ----- //

export const getRoleByIdSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
});

// ----- Create Role Validation ----- //

export const createRoleSchema = Joi.object({
  roleName: Joi.string().trim().min(2).max(50).required(),
  description: Joi.string().trim().allow(null, ''),
  isActive: Joi.boolean().default(true),
});

// ----- Update Role Validation ----- //

export const updateRoleSchema = Joi.object({
  roleName: Joi.string().trim().min(2).max(50),
  description: Joi.string().trim().allow(null, ''),
  isActive: Joi.boolean(),
}).min(1);

// ----- Delete Role Validation ----- //

export const deleteRoleSchema = Joi.object({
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
