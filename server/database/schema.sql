-- Database schema untuk Movie App
-- Jalankan script ini di MySQL untuk membuat database dan tabel

-- Membuat database (jika belum ada)
CREATE DATABASE IF NOT EXISTS movie_app;
USE movie_app;

-- Membuat tabel movies
CREATE TABLE IF NOT EXISTS movies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    image VARCHAR(500) NOT NULL,
    genre VARCHAR(100) NOT NULL,
    rating DECIMAL(3, 1) NOT NULL DEFAULT 0.0,
    status VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample data (optional)
INSERT INTO movies (title, image, genre, rating, status) VALUES
('The Dark Knight', 'g1.png', 'Action', 9.0, 'Selesai'),
('Inception', 'g2.png', 'Sci-Fi', 8.8, 'Selesai'),
('Interstellar', 'g3.png', 'Sci-Fi', 8.6, 'Belum Selesai'),
('The Matrix', 'g4.png', 'Action', 8.7, 'Selesai'),
('Pulp Fiction', 'g5.png', 'Crime', 8.9, 'Selesai');

-- Membuat tabel users untuk autentikasi
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fullname VARCHAR(255) NOT NULL,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    verification_token VARCHAR(255) NULL,
    email_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

