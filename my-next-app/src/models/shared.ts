import { Schema } from "mongoose";

export interface ProductVariant {
  name: string;
  value: string;
  sku?: string;
  priceAdjustment?: number;
  stock?: number;
}

export const productVariantSchema = new Schema<ProductVariant>(
  {
    name: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
    sku: { type: String, trim: true },
    priceAdjustment: { type: Number, min: 0, default: 0 },
    stock: { type: Number, min: 0, default: 0 },
  },
  { _id: false },
);
