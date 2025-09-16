import mongoose, { Schema, Types } from "mongoose";
export interface ITransaction {
  _id: Types.ObjectId;
  fromAccount?: Types.ObjectId;
  toAccount?: Types.ObjectId;
  currency: Types.ObjectId;
  amount: number;
  memo?: string;
  createdAt: Date;
}
const schema = new Schema<ITransaction>(
  {
    fromAccount: { type: Schema.Types.ObjectId, ref: "BankAccount" },
    toAccount: { type: Schema.Types.ObjectId, ref: "BankAccount" },
    currency: { type: Schema.Types.ObjectId, ref: "Currency", required: true },
    amount: { type: Number, required: true, min: 0 },
    memo: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);
export const Transaction = mongoose.model<ITransaction>("Transaction", schema);
