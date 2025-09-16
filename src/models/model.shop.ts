import mongoose, { Schema, Types } from "mongoose";
export interface IShopItem {
  itemRef: Types.ObjectId;
  price: number;
  currency: Types.ObjectId;
  stock: number;
}
export interface IShop {
  _id: Types.ObjectId;
  vendor: Types.ObjectId;
  name: string;
  items: IShopItem[];
  location?: { lat: number; lng: number };
  createdAt: Date;
  updatedAt: Date;
}
const itemSchema = new Schema<IShopItem>(
  {
    itemRef: {
      type: Schema.Types.ObjectId,
      ref: "InventoryItem",
      required: true,
    },
    price: { type: Number, required: true, min: 0 },
    currency: { type: Schema.Types.ObjectId, ref: "Currency", required: true },
    stock: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);
const schema = new Schema<IShop>(
  {
    vendor: {
      type: Schema.Types.ObjectId,
      ref: "Vendor",
      required: true,
      index: true,
    },
    name: { type: String, required: true },
    items: { type: [itemSchema], default: [] },
    location: { lat: { type: Number }, lng: { type: Number } },
  },
  { timestamps: true }
);
export const Shop = mongoose.model<IShop>("Shop", schema);
