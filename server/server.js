import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import movieRoutes from './routes/movieRoutes.js';
import userRoutes from './routes/userRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import { testConnection } from './config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors()); // Enable CORS untuk frontend
app.use(express.json()); // Parse JSON request body
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded request body

// Serve static files dari folder upload
app.use('/upload', express.static(path.join(__dirname, 'upload')));

// Routes
app.use('/api', movieRoutes);
app.use('/api/auth', userRoutes);
app.use('/api', uploadRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Movie App Backend API',
    version: '1.0.0',
    endpoints: {
      movies: {
        'GET /api/movies': 'List semua movies',
        'GET /api/movie/:id': 'Menampilkan satu movie berdasarkan id',
        'POST /api/movie': 'Menambahkan data movie',
        'PATCH /api/movie/:id': 'Mengubah data berdasarkan id',
        'DELETE /api/movie/:id': 'Menghapus data berdasarkan id'
      },
      authentication: {
        'POST /api/auth/register': 'Registrasi user baru (fullname, username, password, email)',
        'POST /api/auth/login': 'Login user (email, password)',
        'GET /api/auth/verify-email': 'Verifikasi email dengan token (query param: token)'
      },
      upload: {
        'POST /api/upload': 'Upload gambar (multipart/form-data, field: file)'
      }
    }
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString()
  });
});

// Start server
const startServer = async () => {
  try {
    // Test database connection
    const dbConnected = await testConnection();
    
    if (!dbConnected) {
      console.error('⚠️  Server starting without database connection. Please check your database configuration.');
    }
    
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on http://localhost:${PORT}`);
      console.log(`📡 API endpoints available at http://localhost:${PORT}/api`);
      console.log(`💡 Health check: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

