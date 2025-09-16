export const baseResolvers = {
  Query: {
    health: () => ({
      ok: true,
      time: new Date().toISOString(),
      version: "1.0.0",
      ready: true,
    }),
  },
};
