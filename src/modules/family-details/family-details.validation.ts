import Joi from 'joi';
import { GraphQLError } from 'graphql';

// ----- Get Family Details Validation ----- //

export const getFamilyDetailsSchema = Joi.object({
  limit: Joi.number().integer().min(1).max(100).default(20),
  offset: Joi.number().integer().min(0).default(0),
});

// ----- Get Family Detail By ID Validation ----- //

export const getFamilyDetailByIdSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
});

// ----- Create Family Detail Validation ----- //

export const createFamilyDetailSchema = Joi.object({
  userId: Joi.number().integer().positive().required(),

  fatherName: Joi.string().trim().min(2).max(100).allow(null, ''),

  motherName: Joi.string().trim().min(2).max(100).allow(null, ''),

  maritalStatus: Joi.string().trim().min(2).max(20).allow(null, ''),
});

// ----- Update Family Detail Validation ----- //

export const updateFamilyDetailSchema = Joi.object({
  userId: Joi.number().integer().positive(),

  fatherName: Joi.string().trim().min(2).max(100).allow(null, ''),

  motherName: Joi.string().trim().min(2).max(100).allow(null, ''),

  maritalStatus: Joi.string().trim().min(2).max(20).allow(null, ''),
}).min(1);

// ----- Delete Family Detail Validation ----- //

export const deleteFamilyDetailSchema = Joi.object({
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