import { baseResolvers } from "./resolvers.base.js";
import { authResolvers } from "./resolvers.auth.js";
import { avatarResolvers } from "./resolvers.avatar.js";
import { inventoryResolvers } from "./resolvers.inventory.js";
import { currencyResolvers } from "./resolvers.currency.js";
import { vendorShopResolvers } from "./resolvers.vendorShop.js";
import { adminResolvers } from "./resolvers.admin.js";

function deepMerge(a: any, b: any) {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) {
    if (v && typeof v === "object" && !Array.isArray(v))
      out[k] = deepMerge(out[k] ?? {}, v);
    else out[k] = v;
  }
  return out;
}

export const resolvers = [
  authResolvers,
  avatarResolvers,
  inventoryResolvers,
  currencyResolvers,
  vendorShopResolvers,
  adminResolvers,
].reduce((acc, r) => deepMerge(acc, r), baseResolvers);
