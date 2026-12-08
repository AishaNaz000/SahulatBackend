import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import { connectDB } from './config.js';

const port = Number(process.env.PORT) || 5000;

// Start the API first. MongoDB can connect independently, so a temporary
// Atlas/network issue does not make the frontend report that the API is offline.
const server = app.listen(port, () => {
  console.log(`Sahulat API running at http://localhost:${port}`);
  connectDB()
    .then(() => console.log('MongoDB connected successfully'))
    .catch((error) => {
      console.error('MongoDB connection failed:', error.message);
      console.error('Check Atlas Network Access and backend/.env MONGO_URI.');
    });
});

server.on('error', (error) => {
  console.error('Sahulat API could not start:', error.message);
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use. Stop the other backend process.`);
  }
  process.exit(1);
});
