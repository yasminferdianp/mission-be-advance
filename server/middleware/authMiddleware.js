import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Middleware untuk verifikasi JWT token
 * Middleware ini akan memeriksa token di header Authorization
 * dan memvalidasi token menggunakan jwt.verify dengan JWT_SECRET
 */
export const verifyToken = (req, res, next) => {
  try {
    // Ambil token dari header Authorization
    // Format: "Bearer <token>"
    const authHeader = req.headers.authorization;

    // Jika tidak ada header Authorization
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: 'Authentication failed: No token provided'
      });
    }

    // Split untuk mendapatkan token (hilangkan "Bearer ")
    const token = authHeader.split(' ')[1];

    // Jika token tidak ada
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication failed: Invalid token format'
      });
    }

    // Verify token menggunakan jwt.verify dengan JWT_SECRET
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'your-secret-key-change-in-production'
    );

    // Simpan data user dari token ke req.user untuk digunakan di controller
    req.user = decoded;

    // Jika token valid, lanjutkan ke controller dengan next()
    next();
  } catch (error) {
    // Jika token invalid atau expired
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Authentication failed: Invalid token'
      });
    }

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Authentication failed: Token expired'
      });
    }

    // Error lainnya
    return res.status(401).json({
      success: false,
      message: 'Authentication failed: ' + error.message
    });
  }
};

