import mongoose, { Schema, Types } from "mongoose";
export interface IBankAccount {
  _id: Types.ObjectId;
  owner: Types.ObjectId;
  ownerType: "user" | "vendor";
  currency: Types.ObjectId;
  balance: number;
  locked?: boolean;
  createdAt: Date;
  updatedAt: Date;
}
const schema = new Schema<IBankAccount>(
  {
    owner: { type: Schema.Types.ObjectId, required: true, index: true },
    ownerType: { type: String, enum: ["user", "vendor"], required: true },
    currency: { type: Schema.Types.ObjectId, ref: "Currency", required: true },
    balance: { type: Number, default: 0, min: 0 },
    locked: { type: Boolean, default: false },
  },
  { timestamps: true }
);
export const BankAccount = mongoose.model<IBankAccount>("BankAccount", schema);
