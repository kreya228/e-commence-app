import { model, models, Schema, type Model, type Types } from "mongoose";
import { productVariantSchema, type ProductVariant } from "./shared";

export interface ICartItem {
  product: Types.ObjectId;
  variant?: ProductVariant;
  quantity: number;
}

export interface ICart {
  _id?: Types.ObjectId;
  user: Types.ObjectId;
  items: ICartItem[];
  createdAt?: Date;
  updatedAt?: Date;
}

const cartItemSchema = new Schema<ICartItem>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    variant: { type: productVariantSchema, default: undefined },
    quantity: { type: Number, required: true, min: 1, default: 1 },
  },
  { _id: false },
);

const cartSchema = new Schema<ICart>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    items: { type: [cartItemSchema], default: [] },
  },
  { timestamps: true },
);

const Cart =
  (models.Cart as Model<ICart> | undefined) ?? model<ICart>("Cart", cartSchema);

export default Cart;
