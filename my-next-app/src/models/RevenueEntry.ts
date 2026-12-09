import { model, models, Schema, type Model, type Types } from "mongoose";

export interface IRevenueEntry {
  _id?: Types.ObjectId;
  order: Types.ObjectId;
  type: "SALE" | "REFUND";
  amount: number;
  createdAt?: Date;
}

const revenueEntrySchema = new Schema<IRevenueEntry>(
  {
    order: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    type: { type: String, enum: ["SALE", "REFUND"], required: true },
    amount: { type: Number, required: true, min: 0 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

revenueEntrySchema.index({ order: 1, type: 1 });
revenueEntrySchema.index({ createdAt: -1 });

const RevenueEntry =
  (models.RevenueEntry as Model<IRevenueEntry> | undefined) ??
  model<IRevenueEntry>("RevenueEntry", revenueEntrySchema);

export default RevenueEntry;
