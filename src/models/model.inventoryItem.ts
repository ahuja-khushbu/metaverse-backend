import mongoose, { Schema, Types } from "mongoose";
export interface IInventoryItem {
  _id: Types.ObjectId;
  owner: Types.ObjectId;
  name: string;
  category: "cosmetic" | "consumable" | "tool";
  metadata: Record<string, unknown>;
  quantity: number;
  tradable: boolean;
  deleted?: boolean;
  createdAt: Date;
  updatedAt: Date;
}
const schema = new Schema<IInventoryItem>(
  {
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: { type: String, required: true },
    category: {
      type: String,
      enum: ["cosmetic", "consumable", "tool"],
      default: "cosmetic",
    },
    metadata: { type: Schema.Types.Mixed, default: {} },
    quantity: { type: Number, default: 1, min: 0 },
    tradable: { type: Boolean, default: true },
    deleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);
export const InventoryItem = mongoose.model<IInventoryItem>(
  "InventoryItem",
  schema
);
