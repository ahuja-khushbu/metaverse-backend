import mongoose, { Schema, Types } from "mongoose";
export interface IVendor {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  displayName: string;
  rating: number;
  createdAt: Date;
  updatedAt: Date;
}
const schema = new Schema<IVendor>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    displayName: { type: String, required: true },
    rating: { type: Number, default: 0, min: 0, max: 5 },
  },
  { timestamps: true }
);
export const Vendor = mongoose.model<IVendor>("Vendor", schema);
