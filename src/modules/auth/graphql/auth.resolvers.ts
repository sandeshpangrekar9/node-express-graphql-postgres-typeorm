import { authService } from '../auth.service.js';
import { SUCCESS_MESSAGES } from '../../../common/constants/messages.js';

// ----- Auth Resolvers ----- //

export const authResolvers = {
  Mutation: {
    // Login.
    login: async (
      _parent: unknown,
      args: { input: unknown },
    ) => {
      const data = await authService.login(args.input);

      return {
        message: SUCCESS_MESSAGES.LOGIN,
        data,
      };
    },
  },
};