import { model, models, Schema, type Model, type Types } from "mongoose";
import { productVariantSchema, type ProductVariant } from "./shared";

export interface IProduct {
  _id?: Types.ObjectId;
  name: string;
  description: string;
  price: number;
  discountPrice?: number;
  stock: number;
  category: string;
  subCategory?: string;
  brand?: string;
  slug?: string;
  featured?: boolean;
  images: string[];
  variants: ProductVariant[];
  rating: number;
  numReviews: number;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const productSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    category: { type: String, required: true, trim: true, index: true },
    subCategory: { type: String, trim: true },
    brand: { type: String, trim: true, index: true },
    slug: { type: String, trim: true, unique: true, sparse: true, index: true },
    featured: { type: Boolean, default: false, index: true },
    images: { type: [String], default: [] },
    variants: { type: [productVariantSchema], default: [] },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    numReviews: { type: Number, min: 0, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

productSchema.index({ category: 1, subCategory: 1, isActive: 1 });
productSchema.index({ name: "text", description: "text", brand: "text" });

const Product =
  (models.Product as Model<IProduct> | undefined) ??
  model<IProduct>("Product", productSchema);

export default Product;
