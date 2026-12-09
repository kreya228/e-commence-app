import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";

const registrationSchema = z
  .object({
    name: z.string().trim().min(2, "Full name must be at least 2 characters."),
    email: z.email("Enter a valid email address."),
    password: z
      .string()
      .min(6, "Password must contain at least 6 characters.")
      .max(128, "Password must be 128 characters or fewer."),
    confirmPassword: z.string(),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const parsed = registrationSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      {
        error: "Please correct the registration fields.",
        fields: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  if (!process.env.MONGODB_URI) {
    return Response.json(
      { error: "Registration is unavailable because MongoDB is not configured." },
      { status: 503 },
    );
  }

  const { name, email, password } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  try {
    await connectToDatabase();
    const existing = await User.findOne({ email: normalizedEmail }).select("_id");
    if (existing) {
      return Response.json(
        { error: "An account with this email already exists." },
        { status: 409 },
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await User.create({
      name,
      email: normalizedEmail,
      password: passwordHash,
      role: "USER",
    });

    return Response.json(
      { message: "Account created successfully." },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === 11000) {
      return Response.json(
        { error: "An account with this email already exists." },
        { status: 409 },
      );
    }
    console.error("Unable to register user.", {
      errorName: error instanceof Error ? error.name : "UnknownError",
    });
    return Response.json(
      { error: "Registration could not be completed right now." },
      { status: 500 },
    );
  }
}
