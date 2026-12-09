import mongoose from "mongoose";

type MongooseCache = {
  connection: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

export class MongoConfigurationError extends Error {
  constructor() {
    super("MONGODB_URI is not configured.");
    this.name = "MongoConfigurationError";
  }
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache =
  globalThis.mongooseCache ?? { connection: null, promise: null };

globalThis.mongooseCache = cached;

export async function connectToDatabase(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI?.trim();

  if (!uri) {
    throw new MongoConfigurationError();
  }

  if (!/^mongodb(?:\+srv)?:\/\//i.test(uri)) {
    throw new Error("MONGODB_URI must use a mongodb:// or mongodb+srv:// scheme.");
  }

  if (cached.connection) {
    if (cached.connection.connection.readyState !== 1) {
      cached.connection = null;
      cached.promise = null;
    } else {
      await cached.connection.connection.db?.admin().ping();
      return cached.connection;
    }
  }

  if (cached.promise) {
    const connection = await cached.promise;
    await connection.connection.db?.admin().ping();
    return connection;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 10000,
        connectTimeoutMS: 10000,
      })
      .then(
        async (connection) => {
          await connection.connection.db?.admin().ping();
          cached.connection = connection;
          return connection;
        },
        (error: unknown) => {
          cached.promise = null;
          if (error instanceof Error) {
            throw new Error(
              `MongoDB Atlas connection failed: ${error.name}. Check the URI, credentials, network access, and cluster availability.`,
              { cause: error },
            );
          }
          throw new Error("MongoDB Atlas connection failed.");
        },
      );
  }

  return cached.promise;
}

export default connectToDatabase;
