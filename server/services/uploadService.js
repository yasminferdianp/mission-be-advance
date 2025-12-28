import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Service untuk konfigurasi multer dan menerima file payload
 * File akan disimpan ke folder 'upload' di root directory
 */

// Konfigurasi storage untuk multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Tentukan destination folder: upload di root directory
    cb(null, path.join(__dirname, '../upload'));
  },
  filename: (req, file, cb) => {
    // Generate unique filename: timestamp + original name
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, `${name}-${uniqueSuffix}${ext}`);
  }
});

// Filter untuk hanya menerima file gambar
const fileFilter = (req, file, cb) => {
  // Cek ekstensi file
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
  const ext = path.extname(file.originalname).toLowerCase();
  
  if (allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only image files are allowed.'), false);
  }
};

// Konfigurasi multer
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB max file size
  }
});

/**
 * Middleware untuk upload single file dengan field name 'file'
 * Gunakan ini di route untuk menerima file upload
 */
export const uploadSingle = upload.single('file');

/**
 * Middleware untuk upload multiple files
 */
export const uploadMultiple = upload.array('files', 10); // Max 10 files

export default upload;

