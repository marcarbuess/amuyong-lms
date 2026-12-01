import { getUserFromToken } from '../../../lib/auth';

export default function handler(req, res) {
  const decoded = getUserFromToken(req);
  if (!decoded) {
    return res.status(401).json({ error: 'Not logged in' });
  }
  res.status(200).json({ user: decoded });
}