import mongoose from 'mongoose';
import app from '../src/app.js';

let connecting = null;

function connectDB() {
  if (mongoose.connection.readyState === 1) return Promise.resolve();
  if (!connecting) {
    connecting = mongoose.connect(process.env.MONGO_URI).catch((err) => {
      connecting = null;
      throw err;
    });
  }
  return connecting;
}

export default async function handler(req, res) {
  try {
    await connectDB();
  } catch (e) {
    console.error('MONGO CONNECT ERROR:', e.message);
  }
  return app(req, res);
}