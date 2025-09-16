import { Vendor } from "../models/model.vendor.js";
import { AppError } from "../utils/error.js";
import { StatusCodes } from "http-status-codes";

export async function createVendor(userId: string, displayName: string) {
  const exists = await Vendor.findOne({ user: userId });
  if (exists) throw new AppError("Vendor already exists", StatusCodes.CONFLICT);
  return Vendor.create({ user: userId, displayName });
}

export async function listVendors() {
  return Vendor.find().lean();
}
