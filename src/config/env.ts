import "dotenv/config";

const must = (k: string, fb?: string) => {
  const v = process.env[k] ?? fb;
  if (!v) throw new Error(`Missing env: ${k}`);
  return v;
};

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 4000),
  mongoUri: must("MONGO_URI", "mongodb://localhost:27017/metaverse_backend"),
  jwtSecret: must("JWT_SECRET"),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "7d",
  corsOrigin: process.env.CORS_ORIGIN ?? "*",
};
