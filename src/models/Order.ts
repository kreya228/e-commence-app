import { model, models, Schema, type Model, type Types } from "mongoose";
import { productVariantSchema, type ProductVariant } from "./shared";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REFUNDED";

export type PaymentStatus = "PENDING" | "COLLECTED" | "REFUNDED";

export type RequestReviewStatus = "NONE" | "PENDING" | "APPROVED" | "REJECTED";

export interface IOrderRequest {
  requested: boolean;
  reason?: string;
  requestedAt?: Date;
  status: RequestReviewStatus;
  reviewedAt?: Date;
  reviewedBy?: Types.ObjectId;
  adminNote?: string;
}

export interface IShippingAddress {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface IOrderItem {
  product: Types.ObjectId;
  productName: string;
  productImage?: string;
  variant?: ProductVariant;
  quantity: number;
  unitPrice: number;
}

export interface IOrderStatusHistory {
  status: OrderStatus;
  changedAt: Date;
  note?: string;
  changedBy?: Types.ObjectId;
}

export interface IOrder {
  _id?: Types.ObjectId;
  orderNumber: string;
  user: Types.ObjectId;
  items: IOrderItem[];
  shippingAddress: IShippingAddress;
  subtotal: number;
  shippingFee: number;
  discount?: number;
  total: number;
  paymentMethod: "COD";
  paymentStatus: PaymentStatus;
  paymentCollectedAt?: Date;
  status: OrderStatus;
  statusHistory: IOrderStatusHistory[];
  stockRestored?: boolean;
  cancellationRequest?: IOrderRequest;
  returnRequest?: IOrderRequest;
  deliveredAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const shippingAddressSchema = new Schema<IShippingAddress>(
  {
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    addressLine1: { type: String, required: true, trim: true },
    addressLine2: { type: String, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    postalCode: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const orderItemSchema = new Schema<IOrderItem>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    productName: { type: String, required: true, trim: true },
    productImage: { type: String, trim: true },
    variant: { type: productVariantSchema, default: undefined },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const orderStatusHistorySchema = new Schema<IOrderStatusHistory>(
  {
    status: {
      type: String,
      enum: [
        "PENDING",
        "CONFIRMED",
        "PROCESSING",
        "SHIPPED",
        "DELIVERED",
        "CANCELLED",
        "REFUNDED",
      ],
      required: true,
    },
    changedAt: { type: Date, default: Date.now },
    note: { type: String, trim: true },
    changedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { _id: false },
);

const orderRequestSchema = new Schema<IOrderRequest>(
  {
    requested: { type: Boolean, default: false },
    reason: { type: String, trim: true },
    requestedAt: { type: Date },
    status: {
      type: String,
      enum: ["NONE", "PENDING", "APPROVED", "REJECTED"],
      default: "NONE",
    },
    reviewedAt: { type: Date },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
    adminNote: { type: String, trim: true },
  },
  { _id: false },
);

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, trim: true },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: { type: [orderItemSchema], required: true, default: [] },
    shippingAddress: { type: shippingAddressSchema, required: true },
    subtotal: { type: Number, required: true, min: 0 },
    shippingFee: { type: Number, required: true, min: 0, default: 0 },
    discount: { type: Number, min: 0, default: 0 },
    total: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, enum: ["COD"], required: true },
    paymentStatus: {
      type: String,
      enum: ["PENDING", "COLLECTED", "REFUNDED"],
      default: "PENDING",
    },
    paymentCollectedAt: { type: Date },
    status: {
      type: String,
      enum: [
        "PENDING",
        "CONFIRMED",
        "PROCESSING",
        "SHIPPED",
        "DELIVERED",
        "CANCELLED",
        "REFUNDED",
      ],
      default: "PENDING",
    },
    statusHistory: { type: [orderStatusHistorySchema], default: [] },
    stockRestored: { type: Boolean, default: false },
    cancellationRequest: { type: orderRequestSchema, default: () => ({ requested: false, status: "NONE" }) },
    returnRequest: { type: orderRequestSchema, default: () => ({ requested: false, status: "NONE" }) },
    deliveredAt: { type: Date },
  },
  { timestamps: true },
);

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ paymentStatus: 1, createdAt: -1 });
orderSchema.index({ "cancellationRequest.status": 1 });
orderSchema.index({ "returnRequest.status": 1 });

const Order =
  (models.Order as Model<IOrder> | undefined) ??
  model<IOrder>("Order", orderSchema);

export default Order;
