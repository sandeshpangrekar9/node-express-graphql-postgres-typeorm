import Joi from 'joi';
import { GraphQLError } from 'graphql';

// ----- Get Role Permissions Validation ----- //

export const getRolePermissionsSchema = Joi.object({
  limit: Joi.number().integer().min(1).max(100).default(20),
  offset: Joi.number().integer().min(0).default(0),
});

// ----- Get Role Permission By ID Validation ----- //

export const getRolePermissionByIdSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
});

// ----- Create Role Permission Validation ----- //

export const createRolePermissionSchema = Joi.object({
  roleId: Joi.number().integer().positive().required(),
  permissionId: Joi.number().integer().positive().required(),
});

// ----- Update Role Permission Validation ----- //

export const updateRolePermissionSchema = Joi.object({
  roleId: Joi.number().integer().positive(),
  permissionId: Joi.number().integer().positive(),
}).min(1);

// ----- Delete Role Permission Validation ----- //

export const deleteRolePermissionSchema = Joi.object({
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