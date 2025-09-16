import mongoose, { Schema, Types } from "mongoose";
export interface IAuditLog {
  _id: Types.ObjectId;
  actor?: Types.ObjectId;
  action: string;
  target?: Types.ObjectId;
  meta?: Record<string, unknown>;
  createdAt: Date;
}
const schema = new Schema<IAuditLog>(
  {
    actor: { type: Schema.Types.ObjectId, ref: "User" },
    action: { type: String, required: true, index: true },
    target: { type: Schema.Types.ObjectId },
    meta: { type: Schema.Types.Mixed },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);
export const AuditLog = mongoose.model<IAuditLog>("AuditLog", schema);
