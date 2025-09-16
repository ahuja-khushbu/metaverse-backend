import mongoose, { Schema, Types } from "mongoose";
export interface ICurrency {
  _id: Types.ObjectId;
  code: string;
  name: string;
  precision: number;
  createdAt: Date;
  updatedAt: Date;
}
const schema = new Schema<ICurrency>(
  {
    code: {
      type: String,
      unique: true,
      required: true,
      uppercase: true,
      index: true,
    },
    name: { type: String, required: true },
    precision: { type: Number, default: 2, min: 0, max: 8 },
  },
  { timestamps: true }
);
export const Currency = mongoose.model<ICurrency>("Currency", schema);
