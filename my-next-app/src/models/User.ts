import { model, models, Schema, type Model, type Types } from "mongoose";

export interface IUser {
  _id?: Types.ObjectId;
  name: string;
  email: string;
  password?: string;
  image?: string;
  role: "USER" | "ADMIN";
  googleId?: string;
  wishlist: Types.ObjectId[];
  createdAt?: Date;
  updatedAt?: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, select: false },
    image: { type: String, trim: true },
    role: { type: String, enum: ["USER", "ADMIN"], default: "USER" },
    googleId: { type: String, trim: true, unique: true, sparse: true },
    wishlist: {
      type: [{ type: Schema.Types.ObjectId, ref: "Product" }],
      default: [],
    },
  },
  { timestamps: true },
);

const User =
  (models.User as Model<IUser> | undefined) ??
  model<IUser>("User", userSchema);

export default User;
