import mongoose, { Schema, Types } from "mongoose";
export interface ILocation {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  coords: { lat: number; lng: number };
  updatedAt: Date;
}
const schema = new Schema<ILocation>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    coords: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
  },
  { timestamps: { createdAt: false, updatedAt: true } }
);
export const Location = mongoose.model<ILocation>("Location", schema);
