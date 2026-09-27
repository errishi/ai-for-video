import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    console.warn("MONGODB_URI is not defined in environment variables. Database features will be limited.");
}

let cached = global.mongoose;

if (!cached) {
    cached = global.mongoose = {
        conn: null,
        promise: null
    };
}

export async function ConnectToDatabase() {
    if (!MONGODB_URI) {
        throw new Error("Please define MONGODB_URI in environment variables.");
    }

    if (cached.conn) {
        return cached.conn;
    }

    if (!cached.promise) {
        const opts = {
            bufferCommands: false,
        };

        cached.promise = mongoose
            .connect(MONGODB_URI, opts)
            .then((m) => m.connection);
    }

    try {
        cached.conn = await cached.promise;
    } catch (err) {
        cached.promise = null;
        console.error("MongoDB connection failed:", err);
        throw err;
    }

    return cached.conn;
}