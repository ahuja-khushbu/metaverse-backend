import { mergeTypeDefs } from "@graphql-tools/merge";
import { baseTypeDefs } from "./schema.base.js";
import { authTypeDefs } from "./schema.auth.js";
import { avatarTypeDefs } from "./schema.avatar.js";
import { inventoryTypeDefs } from "./schema.inventory.js";
import { currencyTypeDefs } from "./schema.currency.js";
import { vendorShopTypeDefs } from "./schema.vendorShop.js";
import { adminTypeDefs } from "./schema.admin.js";

export const typeDefs = mergeTypeDefs([
  baseTypeDefs,
  authTypeDefs,
  avatarTypeDefs,
  inventoryTypeDefs,
  currencyTypeDefs,
  vendorShopTypeDefs,
  adminTypeDefs,
]);
