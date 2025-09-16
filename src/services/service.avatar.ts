import mongoose from "mongoose";
import { Avatar } from "../models/model.avatar.js";
import { InventoryItem } from "../models/model.inventoryItem.js";
import { AppError } from "../utils/error.js";
import { StatusCodes } from "http-status-codes";
import { wsBus } from "../ws/bus.js";

export async function createAvatar(
  userId: string,
  heroName: string,
  traits: Record<string, unknown>
) {
  const avatar = await Avatar.create({ owner: userId, heroName, traits });
  return avatar;
}

export async function listMyAvatars(userId: string) {
  return Avatar.find({ owner: userId, deleted: { $ne: true } }).lean();
}

export async function updateAvatarTraits(
  userId: string,
  avatarId: string,
  traits: Record<string, unknown>
) {
  const av = await Avatar.findOneAndUpdate(
    { _id: avatarId, owner: userId },
    { traits },
    { new: true }
  );
  if (!av) throw new AppError("Avatar not found", StatusCodes.NOT_FOUND);
  return av;
}

export async function equipItem(
  userId: string,
  avatarId: string,
  itemId: string
) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const item = await InventoryItem.findOne({
      _id: itemId,
      owner: userId,
      quantity: { $gt: 0 },
    }).session(session);
    if (!item)
      throw new AppError("Item not found in inventory", StatusCodes.NOT_FOUND);

    const av = await Avatar.findOne({ _id: avatarId, owner: userId }).session(
      session
    );
    if (!av) throw new AppError("Avatar not found", StatusCodes.NOT_FOUND);

    if (!av.equippedItemIds.some((id) => String(id) === String(item._id))) {
      av.equippedItemIds.push(item._id);
      await av.save({ session });
    }
    await session.commitTransaction();
    session.endSession();

    const payload = {
      userId,
      avatarId: String(av._id),
      itemId: String(item._id),
    };
    wsBus.emit("avatar.equip", payload);
    return av;
  } catch (e) {
    await session.abortTransaction();
    session.endSession();
    throw e;
  }
}

export async function unequipItem(
  userId: string,
  avatarId: string,
  itemId: string
) {
  const av = await Avatar.findOneAndUpdate(
    { _id: avatarId, owner: userId },
    { $pull: { equippedItemIds: itemId } },
    { new: true }
  );
  if (!av) throw new AppError("Avatar not found", StatusCodes.NOT_FOUND);
  return av;
}
