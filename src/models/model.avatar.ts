import mongoose, { Schema, Types } from "mongoose";
export interface IAvatar {
  _id: Types.ObjectId;
  owner: Types.ObjectId;
  heroName: string;
  traits: Record<string, unknown>;
  equippedItemIds: Types.ObjectId[];
  deleted?: boolean;
  createdAt: Date;
  updatedAt: Date;
}
const schema = new Schema<IAvatar>(
  {
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    heroName: { type: String, required: true },
    traits: { type: Schema.Types.Mixed, default: {} },
    equippedItemIds: [{ type: Schema.Types.ObjectId, ref: "InventoryItem" }],
    deleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);
export const Avatar = mongoose.model<IAvatar>("Avatar", schema);
