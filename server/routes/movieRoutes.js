import express from 'express';
import {
  getAllMovies,
  getMovieById,
  addMovie,
  updateMovie,
  deleteMovie
} from '../services/movieService.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * GET /movies
 * Endpoint untuk memperoleh semua data movies dengan query params
 * Query params: genre (filter), sortBy (sort), search (search)
 * Contoh: /api/movies?genre=Action&sortBy=rating&search=dark
 * Protected dengan authentication middleware
 */
router.get('/movies', verifyToken, async (req, res) => {
  try {
    // Ambil query params dari req.query
    const { genre, sortBy, search } = req.query;
    
    const queryParams = {};
    if (genre) queryParams.genre = genre;
    if (sortBy) queryParams.sortBy = sortBy;
    if (search) queryParams.search = search;
    if (req.query.sortOrder) queryParams.sortOrder = req.query.sortOrder;

    const movies = await getAllMovies(queryParams);
    res.json({
      success: true,
      message: 'Movies retrieved successfully',
      data: movies,
      filters: {
        genre: genre || null,
        sortBy: sortBy || null,
        search: search || null
      }
    });
  } catch (error) {
    console.error('Error in GET /movies:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve movies',
      error: error.message
    });
  }
});

/**
 * GET /movie/:id
 * Endpoint untuk memperoleh data movie berdasarkan ID
 * Menggunakan service SELECT untuk menampilkan data spesifik
 * Protected dengan authentication middleware
 */
router.get('/movie/:id', verifyToken, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ID parameter'
      });
    }
    
    const movie = await getMovieById(id);
    
    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Movie not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Movie retrieved successfully',
      data: movie
    });
  } catch (error) {
    console.error(`Error in GET /movie/${req.params.id}:`, error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve movie',
      error: error.message
    });
  }
});

/**
 * POST /movie
 * Endpoint untuk menambah data movie baru
 * Menggunakan service INSERT/ADD yang sudah dibuat
 * Protected dengan authentication middleware
 */
router.post('/movie', verifyToken, async (req, res) => {
  try {
    const { title, image, genre, rating, status } = req.body;
    
    // Validasi input
    if (!title || !image || !genre || rating === undefined || !status) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: title, image, genre, rating, status'
      });
    }
    
    const movieData = {
      title,
      image,
      genre,
      rating: parseFloat(rating),
      status
    };
    
    const newMovie = await addMovie(movieData);
    
    res.status(201).json({
      success: true,
      message: 'Movie added successfully',
      data: newMovie
    });
  } catch (error) {
    console.error('Error in POST /movie:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add movie',
      error: error.message
    });
  }
});

/**
 * PATCH /movie/:id
 * Endpoint untuk melakukan perubahan data berdasarkan ID
 * Menggunakan service UPDATE yang sudah dibuat
 * Protected dengan authentication middleware
 */
router.patch('/movie/:id', verifyToken, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ID parameter'
      });
    }
    
    const movieData = req.body;
    
    // Validasi bahwa ada data yang akan diupdate
    if (Object.keys(movieData).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No data provided for update'
      });
    }
    
    const updatedMovie = await updateMovie(id, movieData);
    
    if (!updatedMovie) {
      return res.status(404).json({
        success: false,
        message: 'Movie not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Movie updated successfully',
      data: updatedMovie
    });
  } catch (error) {
    console.error(`Error in PATCH /movie/${req.params.id}:`, error);
    res.status(500).json({
      success: false,
      message: 'Failed to update movie',
      error: error.message
    });
  }
});

/**
 * DELETE /movie/:id
 * Endpoint untuk menghapus data berdasarkan ID
 * Menggunakan service DELETE yang sudah dibuat
 * Protected dengan authentication middleware
 */
router.delete('/movie/:id', verifyToken, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ID parameter'
      });
    }
    
    const deleted = await deleteMovie(id);
    
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Movie not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Movie deleted successfully'
    });
  } catch (error) {
    console.error(`Error in DELETE /movie/${req.params.id}:`, error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete movie',
      error: error.message
    });
  }
});

export default router;

