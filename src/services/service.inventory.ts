import { InventoryItem } from "../models/model.inventoryItem.js";
import { AppError } from "../utils/error.js";
import { StatusCodes } from "http-status-codes";

export async function addItem(
  userId: string,
  data: {
    name: string;
    category: "cosmetic" | "consumable" | "tool";
    metadata?: Record<string, unknown>;
    quantity: number;
    tradable: boolean;
  }
) {
  const item = await InventoryItem.create({ owner: userId, ...data });
  return item;
}

export async function listMyInventory(userId: string) {
  return InventoryItem.find({ owner: userId, deleted: { $ne: true } }).lean();
}

export async function consumeItem(userId: string, itemId: string, qty: number) {
  const item = await InventoryItem.findOne({ _id: itemId, owner: userId });
  if (!item) throw new AppError("Item not found", StatusCodes.NOT_FOUND);
  if (item.quantity < qty)
    throw new AppError("Insufficient quantity", StatusCodes.BAD_REQUEST);
  item.quantity -= qty;
  await item.save();
  return item;
}
