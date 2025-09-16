import {
  addItem,
  listMyInventory,
  consumeItem,
} from "../services/service.inventory.js";

export const inventoryResolvers = {
  Query: {
    myInventory: (_: any, __: any, ctx: any) =>
      ctx.user ? listMyInventory(ctx.user.sub) : [],
  },
  Mutation: {
    addInventoryItem: (_: any, args: any, ctx: any) => {
      if (!ctx.user) throw new Error("Unauthorized");
      return addItem(ctx.user.sub, {
        name: args.name,
        category: args.category ?? "cosmetic",
        quantity: args.quantity ?? 1,
        metadata: args.metadata ?? {},
        tradable: args.tradable ?? true,
      });
    },
    consumeInventoryItem: (_: any, { itemId, qty }: any, ctx: any) => {
      if (!ctx.user) throw new Error("Unauthorized");
      return consumeItem(ctx.user.sub, itemId, qty);
    },
  },
  InventoryItem: { id: (i: any) => String(i._id) },
};
