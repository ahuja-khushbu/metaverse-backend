import { createVendor, listVendors } from "../services/service.vendor.js";
import {
  addListing,
  createShop,
  listShops,
  purchase,
} from "../services/service.shop.js";

export const vendorShopResolvers = {
  Query: {
    vendors: () => listVendors(),
    shops: () => listShops(),
  },
  Mutation: {
    createVendor: (_: any, { displayName }: any, ctx: any) => {
      if (!ctx.user) throw new Error("Unauthorized");
      return createVendor(ctx.user.sub, displayName);
    },
    createShop: (_: any, { name, lat, lng }: any, ctx: any) => {
      if (!ctx.user) throw new Error("Unauthorized");
      return createShop(ctx.user.sub, name, { lat, lng });
    },
    addListing: (_: any, args: any, ctx: any) => {
      if (!ctx.user) throw new Error("Unauthorized");
      return addListing(ctx.user.sub, args);
    },
    purchase: async (_: any, args: any, ctx: any) => {
      if (!ctx.user) throw new Error("Unauthorized");
      await purchase(ctx.user.sub, args);
      return true;
    },
  },
  Vendor: { id: (v: any) => String(v._id) },
  Shop: { id: (s: any) => String(s._id) },
};
