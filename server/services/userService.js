import pool from '../config/database.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { sendVerificationEmail } from './emailService.js';

/**
 * Service untuk operasi authentication (Register dan Login)
 */

/**
 * REGISTER - Menambahkan user baru
 * Password akan di-encrypt menggunakan bcrypt sebelum disimpan
 * @param {Object} userData - Data user yang akan didaftarkan
 * @param {string} userData.fullname - Nama lengkap user
 * @param {string} userData.username - Username user (harus unique)
 * @param {string} userData.password - Password user (akan di-encrypt)
 * @param {string} userData.email - Email user (harus unique)
 * @returns {Promise<Object>} Data user yang baru dibuat (tanpa password)
 */
export const registerUser = async (userData) => {
  try {
    const { fullname, username, password, email } = userData;

    // Cek apakah username sudah ada
    const [existingUsername] = await pool.execute(
      'SELECT id FROM users WHERE username = ?',
      [username]
    );

    if (existingUsername.length > 0) {
      throw new Error('Username already exists');
    }

    // Cek apakah email sudah ada
    const [existingEmail] = await pool.execute(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingEmail.length > 0) {
      throw new Error('Email already exists');
    }

    // Encrypt password menggunakan bcrypt dengan salt rounds 10
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate unique token untuk verifikasi email menggunakan uuid
    const verificationToken = uuidv4();

    // Insert user baru ke database dengan verification_token
    const [result] = await pool.execute(
      'INSERT INTO users (fullname, username, password, email, verification_token) VALUES (?, ?, ?, ?, ?)',
      [fullname, username, hashedPassword, email, verificationToken]
    );

    // Mengambil data user yang baru saja diinsert (tanpa password)
    const [newUser] = await pool.execute(
      'SELECT id, fullname, username, email, created_at FROM users WHERE id = ?',
      [result.insertId]
    );

    // Kirim email verifikasi menggunakan sendmail function
    try {
      await sendVerificationEmail(email, verificationToken);
    } catch (emailError) {
      // Log error tapi jangan gagalkan registrasi
      console.error('Failed to send verification email:', emailError);
      // User tetap terdaftar meskipun email gagal dikirim
    }

    return newUser[0];
  } catch (error) {
    console.error('Error in registerUser:', error);
    throw error;
  }
};

/**
 * LOGIN - Melakukan autentikasi user
 * Memeriksa email dan password, lalu mengembalikan JWT token jika valid
 * @param {Object} loginData - Data login user
 * @param {string} loginData.email - Email user
 * @param {string} loginData.password - Password user
 * @returns {Promise<Object>} Object berisi user data dan token
 */
export const loginUser = async (loginData) => {
  try {
    const { email, password } = loginData;

    // Cek apakah user dengan email tersebut ada
    const [users] = await pool.execute(
      'SELECT id, fullname, username, password, email FROM users WHERE email = ?',
      [email]
    );

    // Jika user tidak ditemukan
    if (users.length === 0) {
      return null; // Akan di-handle di controller dengan status 401
    }

    const user = users[0];

    // Compare password yang diinput dengan password yang tersimpan di database
    const isPasswordValid = await bcrypt.compare(password, user.password);

    // Jika password tidak cocok
    if (!isPasswordValid) {
      return null; // Akan di-handle di controller dengan status 401
    }

    // Jika email dan password cocok, generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        email: user.email
      },
      process.env.JWT_SECRET || 'your-secret-key-change-in-production',
      {
        expiresIn: '24h' // Token berlaku selama 24 jam
      }
    );

    // Return user data (tanpa password) dan token
    return {
      user: {
        id: user.id,
        fullname: user.fullname,
        username: user.username,
        email: user.email
      },
      token
    };
  } catch (error) {
    console.error('Error in loginUser:', error);
    throw error;
  }
};

/**
 * VERIFY EMAIL - Memverifikasi email user berdasarkan token
 * @param {string} token - Token verifikasi dari email
 * @returns {Promise<Object>} Data user yang sudah diverifikasi atau null jika token invalid
 */
export const verifyEmail = async (token) => {
  try {
    // Cari user berdasarkan verification_token
    const [users] = await pool.execute(
      'SELECT id, email, email_verified FROM users WHERE verification_token = ?',
      [token]
    );

    // Jika token tidak ditemukan
    if (users.length === 0) {
      return null;
    }

    const user = users[0];

    // Jika email sudah diverifikasi sebelumnya
    if (user.email_verified) {
      return { alreadyVerified: true, user };
    }

    // Update email_verified menjadi true dan hapus verification_token
    await pool.execute(
      'UPDATE users SET email_verified = TRUE, verification_token = NULL WHERE id = ?',
      [user.id]
    );

    // Ambil data user yang sudah diupdate
    const [verifiedUser] = await pool.execute(
      'SELECT id, fullname, username, email, email_verified, created_at FROM users WHERE id = ?',
      [user.id]
    );

    return verifiedUser[0];
  } catch (error) {
    console.error('Error in verifyEmail:', error);
    throw error;
  }
};

