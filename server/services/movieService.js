import pool from '../config/database.js';

/**
 * Service untuk operasi DML (Data Manipulation Language)
 * Mengimplementasikan SELECT, INSERT, UPDATE, DELETE untuk movies
 */

/**
 * SELECT - Mengambil semua data movies dengan support filter, sort, dan search
 * @param {Object} queryParams - Query parameters untuk filter, sort, dan search
 * @param {string} queryParams.genre - Filter berdasarkan genre
 * @param {string} queryParams.sortBy - Sort berdasarkan field (title, rating, created_at)
 * @param {string} queryParams.search - Search berdasarkan title
 * @returns {Promise<Array>} Array of movies
 */
export const getAllMovies = async (queryParams = {}) => {
  try {
    let query = 'SELECT * FROM movies WHERE 1=1';
    const params = [];

    // FILTER - Filter berdasarkan genre menggunakan WHERE
    if (queryParams.genre) {
      query += ' AND genre = ?';
      params.push(queryParams.genre);
    }

    // SEARCH - Search berdasarkan title menggunakan WHERE dan LIKE
    if (queryParams.search) {
      query += ' AND title LIKE ?';
      params.push(`%${queryParams.search}%`);
    }

    // SORT - Sort berdasarkan field menggunakan ORDER BY
    if (queryParams.sortBy) {
      const allowedSortFields = ['title', 'rating', 'created_at', 'id'];
      const sortField = queryParams.sortBy.toLowerCase();
      
      if (allowedSortFields.includes(sortField)) {
        // Default sort order: ASC, bisa ditambahkan DESC jika diperlukan
        const sortOrder = queryParams.sortOrder && queryParams.sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
        query += ` ORDER BY ${sortField} ${sortOrder}`;
      } else {
        // Default sort jika field tidak valid
        query += ' ORDER BY id DESC';
      }
    } else {
      // Default sort jika tidak ada sortBy
      query += ' ORDER BY id DESC';
    }

    const [rows] = await pool.execute(query, params);
    return rows;
  } catch (error) {
    console.error('Error in getAllMovies:', error);
    throw error;
  }
};

/**
 * SELECT - Mengambil data movie berdasarkan ID
 * @param {number} id - ID dari movie
 * @returns {Promise<Object|null>} Data movie atau null jika tidak ditemukan
 */
export const getMovieById = async (id) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM movies WHERE id = ?', [id]);
    return rows.length > 0 ? rows[0] : null;
  } catch (error) {
    console.error(`Error in getMovieById for id ${id}:`, error);
    throw error;
  }
};

/**
 * SELECT - Mengambil data movie berdasarkan attribute lain
 * @param {string} attribute - Nama kolom (contoh: 'genre', 'status')
 * @param {string} value - Nilai yang dicari
 * @returns {Promise<Array>} Array of movies
 */
export const getMoviesByAttribute = async (attribute, value) => {
  try {
    // Validasi attribute untuk mencegah SQL injection
    const allowedAttributes = ['title', 'genre', 'status', 'rating'];
    if (!allowedAttributes.includes(attribute)) {
      throw new Error(`Invalid attribute: ${attribute}`);
    }
    
    const [rows] = await pool.execute(
      `SELECT * FROM movies WHERE ${attribute} = ? ORDER BY id DESC`,
      [value]
    );
    return rows;
  } catch (error) {
    console.error(`Error in getMoviesByAttribute for ${attribute} = ${value}:`, error);
    throw error;
  }
};

/**
 * INSERT - Menambahkan movie baru
 * @param {Object} movieData - Data movie yang akan ditambahkan
 * @param {string} movieData.title - Judul movie
 * @param {string} movieData.image - URL atau path gambar
 * @param {string} movieData.genre - Genre movie
 * @param {number} movieData.rating - Rating movie
 * @param {string} movieData.status - Status movie
 * @returns {Promise<Object>} Data movie yang baru dibuat
 */
export const addMovie = async (movieData) => {
  try {
    const { title, image, genre, rating, status } = movieData;
    
    const [result] = await pool.execute(
      'INSERT INTO movies (title, image, genre, rating, status) VALUES (?, ?, ?, ?, ?)',
      [title, image, genre, rating, status]
    );
    
    // Mengambil data yang baru saja diinsert
    const newMovie = await getMovieById(result.insertId);
    return newMovie;
  } catch (error) {
    console.error('Error in addMovie:', error);
    throw error;
  }
};

/**
 * UPDATE - Mengupdate data movie berdasarkan ID
 * @param {number} id - ID dari movie yang akan diupdate
 * @param {Object} movieData - Data movie yang akan diupdate (partial update)
 * @returns {Promise<Object|null>} Data movie yang sudah diupdate atau null jika tidak ditemukan
 */
export const updateMovie = async (id, movieData) => {
  try {
    // Cek apakah movie dengan id tersebut ada
    const existingMovie = await getMovieById(id);
    if (!existingMovie) {
      return null;
    }
    
    // Build dynamic UPDATE query berdasarkan field yang ada di movieData
    const fields = [];
    const values = [];
    
    if (movieData.title !== undefined) {
      fields.push('title = ?');
      values.push(movieData.title);
    }
    if (movieData.image !== undefined) {
      fields.push('image = ?');
      values.push(movieData.image);
    }
    if (movieData.genre !== undefined) {
      fields.push('genre = ?');
      values.push(movieData.genre);
    }
    if (movieData.rating !== undefined) {
      fields.push('rating = ?');
      values.push(movieData.rating);
    }
    if (movieData.status !== undefined) {
      fields.push('status = ?');
      values.push(movieData.status);
    }
    
    if (fields.length === 0) {
      return existingMovie; // Tidak ada field yang diupdate
    }
    
    values.push(id); // ID untuk WHERE clause
    
    const query = `UPDATE movies SET ${fields.join(', ')} WHERE id = ?`;
    await pool.execute(query, values);
    
    // Mengambil data yang sudah diupdate
    const updatedMovie = await getMovieById(id);
    return updatedMovie;
  } catch (error) {
    console.error(`Error in updateMovie for id ${id}:`, error);
    throw error;
  }
};

/**
 * DELETE - Menghapus movie berdasarkan ID
 * @param {number} id - ID dari movie yang akan dihapus
 * @returns {Promise<boolean>} True jika berhasil dihapus, false jika tidak ditemukan
 */
export const deleteMovie = async (id) => {
  try {
    // Cek apakah movie dengan id tersebut ada
    const existingMovie = await getMovieById(id);
    if (!existingMovie) {
      return false;
    }
    
    await pool.execute('DELETE FROM movies WHERE id = ?', [id]);
    return true;
  } catch (error) {
    console.error(`Error in deleteMovie for id ${id}:`, error);
    throw error;
  }
};

