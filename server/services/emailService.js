import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Service untuk mengirim email menggunakan nodemailer
 * Konfigurasi email menggunakan environment variables
 */

// Konfigurasi transporter untuk nodemailer
// Untuk development, bisa menggunakan Gmail atau service email lainnya
const createTransporter = () => {
  // Konfigurasi untuk Gmail (contoh)
  // Untuk production, gunakan SMTP server yang lebih reliable
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER || 'your-email@gmail.com',
      pass: process.env.EMAIL_PASSWORD || 'your-app-password'
    }
  });
};

/**
 * Fungsi untuk mengirim email verifikasi
 * @param {string} email - Email tujuan
 * @param {string} token - Token verifikasi
 * @returns {Promise<Object>} Info pengiriman email
 */
export const sendVerificationEmail = async (email, token) => {
  try {
    const transporter = createTransporter();
    
    // URL untuk verifikasi email
    const verificationUrl = `${process.env.BASE_URL || 'http://localhost:3000'}/api/auth/verify-email?token=${token}`;
    
    // Konfigurasi email
    const mailOptions = {
      from: process.env.EMAIL_USER || 'your-email@gmail.com',
      to: email,
      subject: 'Verifikasi Email - Movie App',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Verifikasi Email Anda</h2>
          <p>Terima kasih telah mendaftar di Movie App!</p>
          <p>Silakan klik tombol di bawah ini untuk memverifikasi email Anda:</p>
          <a href="${verificationUrl}" 
             style="display: inline-block; padding: 12px 24px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0;">
            Verifikasi Email
          </a>
          <p>Atau copy dan paste link berikut ke browser Anda:</p>
          <p style="word-break: break-all; color: #666;">${verificationUrl}</p>
          <p style="color: #999; font-size: 12px; margin-top: 30px;">
            Jika Anda tidak mendaftar di Movie App, abaikan email ini.
          </p>
        </div>
      `
    };
    
    // Kirim email
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Verification email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('❌ Error sending verification email:', error);
    throw error;
  }
};

