import Joi from 'joi';
import { GraphQLError } from 'graphql';

// ----- Login Validation ----- //

export const loginSchema = Joi.object({
  email: Joi.string()
    .trim()
    .email()
    .max(150)
    .required(),

  password: Joi.string()
    .min(1)
    .max(72)
    .required(),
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