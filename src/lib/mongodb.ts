import mongoose from "mongoose";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache ?? {
  conn: null,
  promise: null,
};

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

export class DatabaseConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DatabaseConfigError";
  }
}

export function isDatabaseConfigured(): boolean {
  const uri = process.env.MONGODB_URI?.trim();
  return Boolean(uri && !uri.includes("<username>") && !uri.includes("<cluster>"));
}

export async function connectDB(): Promise<typeof mongoose> {
  const mongoUri = process.env.MONGODB_URI?.trim();

  if (!mongoUri || mongoUri.includes("<username>")) {
    throw new DatabaseConfigError(
      "MONGODB_URI is not configured. Set a valid MongoDB Atlas or local MongoDB connection string in .env.local."
    );
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(mongoUri, {
        bufferCommands: false,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 8000,
      })
      .then((m) => m)
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (err) {
    cached.promise = null;
    cached.conn = null;
    throw err;
  }
}

export async function getDatabaseStatus(): Promise<{
  configured: boolean;
  connected: boolean;
  readyState: number;
  error?: string;
}> {
  const configured = isDatabaseConfigured();
  if (!configured) {
    return {
      configured: false,
      connected: false,
      readyState: mongoose.connection.readyState,
      error: "MONGODB_URI is not configured.",
    };
  }

  try {
    await connectDB();
    return {
      configured: true,
      connected: mongoose.connection.readyState === 1,
      readyState: mongoose.connection.readyState,
    };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      readyState: mongoose.connection.readyState,
      error: err instanceof Error ? err.message : "Database connection failed",
    };
  }
}
