import mongoose from 'mongoose';
let cached = globalThis.mongoose;
if (!cached) cached = globalThis.mongoose = { conn: null, promise: null };
export async function connectDB() {
  if (cached.conn) return cached.conn;
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is missing');
  if (!cached.promise) cached.promise = mongoose.connect(process.env.MONGO_URI).then(m => m);
  cached.conn = await cached.promise;
  return cached.conn;
}
