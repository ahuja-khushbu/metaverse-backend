import mongoose from "mongoose";
import { Shop } from "../models/model.shop.js";
import { Vendor } from "../models/model.vendor.js";
import { Currency } from "../models/model.currency.js";
import { BankAccount } from "../models/model.bankAccount.js";
import { InventoryItem } from "../models/model.inventoryItem.js";
import { AppError } from "../utils/error.js";
import { StatusCodes } from "http-status-codes";
import { wsBus } from "../ws/bus.js";

export async function createShop(
  userId: string,
  name: string,
  location?: { lat?: number; lng?: number }
) {
  const vendor = await Vendor.findOne({ user: userId });
  if (!vendor)
    throw new AppError("Vendor profile required", StatusCodes.FORBIDDEN);
  const shop = await Shop.create({ vendor: vendor._id, name, location });
  return shop;
}

export async function addListing(
  userId: string,
  input: {
    shopId: string;
    itemName: string;
    itemCategory: "cosmetic" | "consumable" | "tool";
    price: number;
    currencyCode: string;
    stock: number;
    metadata?: Record<string, unknown>;
  }
) {
  const shop = await Shop.findById(input.shopId);
  if (!shop) throw new AppError("Shop not found", StatusCodes.NOT_FOUND);

  const vendor = await Vendor.findOne({ _id: shop.vendor, user: userId });
  if (!vendor) throw new AppError("Not your shop", StatusCodes.FORBIDDEN);

  const currency = await Currency.findOne({
    code: input.currencyCode.toUpperCase(),
  });
  if (!currency)
    throw new AppError("Currency not found", StatusCodes.NOT_FOUND);

  // Create a "SKU template" inventory item tied to vendor for metadata
  const sku = await InventoryItem.create({
    owner: vendor._id,
    name: input.itemName,
    category: input.itemCategory,
    metadata: input.metadata ?? {},
    quantity: 0,
    tradable: true,
  });

  shop.items.push({
    itemRef: sku._id,
    price: input.price,
    currency: currency._id,
    stock: input.stock,
  });
  await shop.save();
  return shop;
}

export async function listShops() {
  return Shop.find().populate("vendor").lean();
}

export async function purchase(
  userId: string,
  input: { shopId: string; listingIndex: number; quantity: number }
) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const shop = await Shop.findById(input.shopId).session(session);
    if (!shop) throw new AppError("Shop not found", StatusCodes.NOT_FOUND);
    const listing = shop.items[input.listingIndex];
    if (!listing)
      throw new AppError("Listing not found", StatusCodes.NOT_FOUND);
    if (listing.stock < input.quantity)
      throw new AppError("Insufficient stock", StatusCodes.BAD_REQUEST);

    const total = listing.price * input.quantity;

    // Find accounts
    const buyerAccount = await BankAccount.findOne({
      owner: userId,
      ownerType: "user",
      currency: listing.currency,
    }).session(session);
    if (!buyerAccount || buyerAccount.balance < total)
      throw new AppError("Insufficient funds", StatusCodes.BAD_REQUEST);

    const vendor = await Vendor.findById(shop.vendor).session(session);
    if (!vendor)
      throw new AppError("Vendor not found", StatusCodes.INTERNAL_SERVER_ERROR);
    let vendorAccount = await BankAccount.findOne({
      owner: vendor._id,
      ownerType: "vendor",
      currency: listing.currency,
    }).session(session);
    if (!vendorAccount) {
      vendorAccount = await BankAccount.create(
        [
          {
            owner: vendor._id,
            ownerType: "vendor",
            currency: listing.currency,
            balance: 0,
          },
        ],
        { session }
      ).then((r) => r[0]);
    }

    // Money move
    buyerAccount.balance -= total;
    vendorAccount.balance += total;
    await buyerAccount.save({ session });
    await vendorAccount.save({ session });

    // Stock decrement
    listing.stock -= input.quantity;
    await shop.save({ session });

    // Give items to buyer
    await InventoryItem.create(
      [
        {
          owner: userId,
          name: `Purchase:${listing.itemRef.toString()}`,
          category: "consumable",
          quantity: input.quantity,
          metadata: { fromShop: shop._id, listingIndex: input.listingIndex },
        },
      ],
      { session }
    );

    await session.commitTransaction();
    session.endSession();
    wsBus.emit("shop.purchase", {
      userId,
      shopId: String(shop._id),
      listingIndex: input.listingIndex,
      quantity: input.quantity,
      total,
    });
    return { total };
  } catch (e) {
    await session.abortTransaction();
    session.endSession();
    throw e;
  }
}
