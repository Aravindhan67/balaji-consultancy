import { verifyAccessToken } from '../config/authConfig.js';

export const verifyAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Access denied. No access token provided.' });
  }

  const accessToken = authHeader.split(' ')[1];
  const decoded = verifyAccessToken(accessToken);
  if (!decoded) {
    return res.status(401).json({
      success: false,
      code: 'TOKEN_EXPIRED',
      message: 'Access token invalid or expired.'
    });
  }

  req.admin = decoded;
  next();
};
