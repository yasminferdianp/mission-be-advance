import express from 'express';
import { registerUser, loginUser, verifyEmail } from '../services/userService.js';

const router = express.Router();

/**
 * POST /register
 * Endpoint untuk registrasi user baru
 * Payload: { fullname, username, password, email }
 */
router.post('/register', async (req, res) => {
  try {
    const { fullname, username, password, email } = req.body;

    // Validasi input
    if (!fullname || !username || !password || !email) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: fullname, username, password, email'
      });
    }

    // Validasi format email sederhana
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email format'
      });
    }

    // Validasi panjang password (minimal 6 karakter)
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    // Register user baru
    const newUser = await registerUser({ fullname, username, password, email });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: newUser
    });
  } catch (error) {
    console.error('Error in POST /register:', error);

    // Handle error untuk username atau email yang sudah ada
    if (error.message === 'Username already exists' || error.message === 'Email already exists') {
      return res.status(409).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to register user',
      error: error.message
    });
  }
});

/**
 * POST /login
 * Endpoint untuk login user
 * Payload: { email, password }
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validasi input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: email, password'
      });
    }

    // Login user
    const result = await loginUser({ email, password });

    // Jika user tidak ditemukan atau password salah
    if (!result) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Jika login berhasil, kirim user data dan token
    res.json({
      success: true,
      message: 'Login successful',
      data: result
    });
  } catch (error) {
    console.error('Error in POST /login:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to login',
      error: error.message
    });
  }
});

/**
 * GET /verify-email
 * Endpoint untuk verifikasi email berdasarkan token yang dikirim via email
 * Query param: token
 */
router.get('/verify-email', async (req, res) => {
  try {
    const { token } = req.query;

    // Validasi token
    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Token is required'
      });
    }

    // Verifikasi email
    const result = await verifyEmail(token);

    // Jika token tidak ditemukan
    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Invalid Verification Token'
      });
    }

    // Jika email sudah diverifikasi sebelumnya
    if (result.alreadyVerified) {
      return res.json({
        success: true,
        message: 'Email already verified',
        data: result.user
      });
    }

    // Jika verifikasi berhasil
    res.json({
      success: true,
      message: 'Email Verified Successfully',
      data: result
    });
  } catch (error) {
    console.error('Error in GET /verify-email:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify email',
      error: error.message
    });
  }
});

export default router;

