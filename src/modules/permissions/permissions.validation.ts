import Joi from 'joi';
import { GraphQLError } from 'graphql';

// ----- Get Permissions Validation ----- //

export const getPermissionsSchema = Joi.object({
  limit: Joi.number().integer().min(1).max(100).default(20),
  offset: Joi.number().integer().min(0).default(0),
});

// ----- Get Permission By ID Validation ----- //

export const getPermissionByIdSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
});

// ----- Create Permission Validation ----- //

export const createPermissionSchema = Joi.object({
  permissionName: Joi.string().trim().min(2).max(100).required(),
  description: Joi.string().trim().allow(null, ''),
});

// ----- Update Permission Validation ----- //

export const updatePermissionSchema = Joi.object({
  permissionName: Joi.string().trim().min(2).max(100),
  description: Joi.string().trim().allow(null, ''),
}).min(1);

// ----- Delete Permission Validation ----- //

export const deletePermissionSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
});

// ----- Common Validation Function ----- //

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