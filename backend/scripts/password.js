// Usage: npm run password -- email@example.com "new password"
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connect } from '../db.js';
import { User } from '../models.js';
const [email, password] = process.argv.slice(2);
if (!email || !password || password.length < 10) { console.log('Usage: npm run password -- email@example.com "new password of 10+ characters"'); process.exit(1); }
await connect();
const u = await User.findOneAndUpdate({ email: email.toLowerCase() }, { $set: { passwordHash: await bcrypt.hash(password, 11) }, $inc: { tokenVersion: 1 } });
console.log(u ? 'Password changed.' : 'No admin user has that email.');
await mongoose.disconnect();
