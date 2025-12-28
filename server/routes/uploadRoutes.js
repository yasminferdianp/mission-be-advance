import express from 'express';
import multer from 'multer';
import { uploadSingle } from '../services/uploadService.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * POST /upload
 * Endpoint untuk upload gambar
 * Payload: file (multipart/form-data)
 * Protected dengan authentication middleware
 */
router.post('/upload', verifyToken, (req, res) => {
  // Gunakan middleware uploadSingle untuk menerima file
  uploadSingle(req, res, (err) => {
    if (err) {
      // Handle error dari multer
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            message: 'File too large. Maximum size is 5MB'
          });
        }
      }
      
      return res.status(400).json({
        success: false,
        message: err.message || 'Error uploading file'
      });
    }

    // Jika tidak ada file yang diupload
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    // Jika upload berhasil, kirim response dengan info file
    res.json({
      success: true,
      message: 'File uploaded successfully',
      data: {
        filename: req.file.filename,
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        path: `/upload/${req.file.filename}` // Path untuk akses file
      }
    });
  });
});

export default router;

