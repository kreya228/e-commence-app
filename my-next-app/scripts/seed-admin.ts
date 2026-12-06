import "./load-env";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectToDatabase } from "../src/lib/mongodb";
import User from "../src/models/User";

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be configured.");
  }

  let connected = false;

  try {
    await connectToDatabase();
    connected = true;

    const passwordHash = await bcrypt.hash(password, 12);
    const admin = await User.findOneAndUpdate(
      { email },
      {
        $set: {
          name: "Store Administrator",
          email,
          password: passwordHash,
          role: "ADMIN",
        },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    ).select("_id email role");

    if (!admin) {
      throw new Error("Admin user could not be created or updated.");
    }

    console.info(`Admin seed completed for ${admin.email}.`);
  } finally {
    if (connected) {
      await mongoose.disconnect();
    }
  }
}

main().catch((error: unknown) => {
  console.error("Admin seed failed:", error);
  process.exitCode = 1;
});
