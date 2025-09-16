export type UserRole = "user" | "vendor" | "admin";

export type JwtPayload = {
  sub: string;
  role: UserRole;
  iat?: number;
  exp?: number;
};

export type Coordinates = { lat: number; lng: number };

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
      requestId?: string;
    }
  }
}
