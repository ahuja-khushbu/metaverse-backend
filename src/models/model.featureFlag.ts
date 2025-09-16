import mongoose, { Schema, Types } from "mongoose";
export interface IFeatureFlag {
  _id: Types.ObjectId;
  key: string;
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}
const schema = new Schema<IFeatureFlag>(
  {
    key: { type: String, required: true, unique: true, index: true },
    enabled: { type: Boolean, default: false },
  },
  { timestamps: true }
);
export const FeatureFlag = mongoose.model<IFeatureFlag>("FeatureFlag", schema);
