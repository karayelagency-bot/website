import mongoose from 'mongoose';
import { MONGODB_URI } from './config.js';

export async function connect() {
  if (!MONGODB_URI) {
    console.error('\nMONGODB_URI is required. Set your MongoDB Atlas connection string in backend/.env.\n');
    process.exit(1);
  }
  if (!MONGODB_URI.startsWith('mongodb+srv://')) {
    console.error('\nMONGODB_URI must be a MongoDB Atlas SRV connection string (mongodb+srv://).\n');
    process.exit(1);
  }
  try {
    await mongoose.connect(MONGODB_URI, { dbName: 'karayel_website', serverSelectionTimeoutMS: 6000 });
  } catch (err) {
    console.error(`
Could not connect to MongoDB Atlas.

Check the Atlas cluster status, network access list, and MONGODB_URI in backend/.env.

Details: ${err.message}
`);
    process.exit(1);
  }
}
