import { dbConnect, User } from '../../../lib/database';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  await dbConnect();

  const { username, password, role } = req.body;

  try {
    const user = await User.findOne({ username, role });
    if (!user) {
      return res.status(401).json({ error: 'Invalid username, password, or role.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid username, password, or role.' });
    }

    if (user.status === 'Inactive') {
      return res.status(403).json({ error: 'Account is inactive.' });
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role, fullname: user.fullname },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    // MANUAL COOKIE SETTING (Fixes the error)
    const maxAge = 60 * 60 * 24; // 1 day in seconds
    res.setHeader('Set-Cookie', `token=${token}; HttpOnly; Path=/; Max-Age=${maxAge}; SameSite=Lax${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`);

    res.status(200).json({ message: 'Login successful', user: { fullname: user.fullname, role: user.role } });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ error: error.message });
  }
}