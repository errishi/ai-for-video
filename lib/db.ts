import { error } from "console";
import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI!

if(!MONGODB_URI){
    throw new Error("Please define mongo_uri in env variables");
}

let cached = global.mongoose

if(!cached){
    cached = global.mongoose = {
        conn: null,
        promise: null
    }
}


export async function ConnectToDatabase(){
    if(cached.conn){
        return cached.conn
    }

    if(!cached.promise){
        const opts = {}     //for production use only

        mongoose
        .connect(MONGODB_URI, opts)
        .then(() => mongoose.connection)
    }

    try {
        cached.conn = await cached.promise
    } catch (err) {
        cached.promise = null;
        throw error
    }

    return cached.conn;
}