import mongoose, { Schema, Types } from "mongoose";
import type { UserRole } from "../types/index.js";

export interface IUser {
  _id: Types.ObjectId;
  email: string;
  name: string;
  passwordHash: string;
  role: UserRole;
  avatar?: Types.ObjectId;
  inventory: Types.ObjectId[];
  currencies: { currency: Types.ObjectId; balance: number }[];
  deleted?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const schema = new Schema<IUser>(
  {
    email: { type: String, unique: true, required: true, index: true },
    name: { type: String, required: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["user", "vendor", "admin"],
      default: "user",
      index: true,
    },
    avatar: { type: Schema.Types.ObjectId, ref: "Avatar" },
    inventory: [{ type: Schema.Types.ObjectId, ref: "InventoryItem" }],
    currencies: [
      {
        currency: {
          type: Schema.Types.ObjectId,
          ref: "Currency",
          required: true,
        },
        balance: { type: Number, default: 0, min: 0 },
      },
    ],
    deleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>("User", schema);
