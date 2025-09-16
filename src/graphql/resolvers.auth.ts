import { registerUser, loginUser, getMe } from "../services/service.auth.js";

export const authResolvers = {
  Query: {
    meAuth: async (_: unknown, __: unknown, ctx: any) =>
      ctx.user ? getMe(ctx.user.sub) : null,
  },
  Mutation: {
    register: async (_: unknown, { input }: any) => registerUser(input),
    login: async (_: unknown, { input }: any) => loginUser(input),
  },
};
