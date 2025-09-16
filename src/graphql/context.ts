import type { ExpressContextFunctionArgument } from "@apollo/server/express4";
import { verifyJwt } from "../utils/jwt.js";
export async function buildContext({ req }: ExpressContextFunctionArgument) {
  const auth = req.headers.authorization;
  let user: any = null;
  if (auth?.startsWith("Bearer ")) {
    try {
      user = verifyJwt(auth.substring(7));
    } catch {}
  }
  return { user };
}
