import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

// Import our new combined file
import { dbConnect, User } from '../lib/database.js';

async function seed() {
  try {
    await dbConnect();
    console.log("Connected to MongoDB successfully!");

    const adminExists = await User.findOne({ username: 'admin1' });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('12345', 10);
      await User.create({
        fullname: 'Admin User',
        username: 'admin1',
        password: hashedPassword,
        role: 'Admin',
        status: 'Active'
      });
      console.log('✅ Admin created! Username: admin1, Password: 12345');
    } else {
      console.log('ℹ️ Admin already exists.');
    }
  } catch (error) {
    console.error("❌ Error:", error.message);
  } finally {
    process.exit();
  }
}
seed();