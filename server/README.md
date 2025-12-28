# Movie App Backend API

Backend API untuk aplikasi Movie App dengan implementasi REST API dan operasi DML (Data Manipulation Language).

## 📋 Langkah-langkah Setup

### Langkah 1: Installing Dependencies

Install semua library yang dibutuhkan:

```bash
cd server
npm install
```

**Dependencies yang diinstall:**
- `express` - Web framework untuk Node.js
- `mysql2` - MySQL driver untuk Node.js
- `dotenv` - Untuk mengelola environment variables
- `cors` - Untuk mengaktifkan CORS
- `bcrypt` - Library untuk encrypt password
- `jsonwebtoken` - Library untuk membuat JWT token untuk authentication

### Langkah 2: Database Configuration

1. **Setup Database MySQL:**
   - Pastikan MySQL sudah terinstall di komputer Anda
   - Buat database baru atau gunakan database yang sudah ada

2. **Jalankan SQL Schema:**
   ```bash
   mysql -u root -p < database/schema.sql
   ```
   Atau copy-paste isi file `database/schema.sql` ke MySQL client Anda.

3. **Konfigurasi Environment Variables:**
   - Copy file `.env.example` menjadi `.env`
   ```bash
   cp .env.example .env
   ```
   
   - Edit file `.env` dan sesuaikan dengan konfigurasi database Anda:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_PORT=3306
   DB_NAME=movie_app
   PORT=3000
   JWT_SECRET=your-secret-key-change-in-production
   ```
   
   **Catatan:** `JWT_SECRET` digunakan untuk sign JWT token. Gunakan string acak yang kuat untuk production.

### Langkah 3: Menjalankan Server

**Development mode:**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

Server akan berjalan di `http://localhost:3000`

## 🗄️ Struktur Database

### Tabel: `movies`

| Column | Type | Description |
|--------|------|-------------|
| id | INT | Primary key, auto increment |
| title | VARCHAR(255) | Judul movie |
| image | VARCHAR(500) | URL atau path gambar |
| genre | VARCHAR(100) | Genre movie |
| rating | DECIMAL(3,1) | Rating movie (0.0 - 10.0) |
| status | VARCHAR(50) | Status movie (Selesai/Belum Selesai) |
| created_at | TIMESTAMP | Waktu pembuatan |
| updated_at | TIMESTAMP | Waktu update terakhir |

### Tabel: `users`

| Column | Type | Description |
|--------|------|-------------|
| id | INT | Primary key, auto increment |
| fullname | VARCHAR(255) | Nama lengkap user |
| username | VARCHAR(100) | Username (unique) |
| password | VARCHAR(255) | Password yang sudah di-encrypt dengan bcrypt |
| email | VARCHAR(255) | Email user (unique) |
| created_at | TIMESTAMP | Waktu pembuatan |
| updated_at | TIMESTAMP | Waktu update terakhir |

## 🔌 API Endpoints

### 1. GET /api/movies
**List semua movies**

**Request:**
```
GET http://localhost:3000/api/movies
```

**Response:**
```json
{
  "success": true,
  "message": "Movies retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "The Dark Knight",
      "image": "g1.png",
      "genre": "Action",
      "rating": 9.0,
      "status": "Selesai",
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### 2. GET /api/movie/:id
**Menampilkan satu movie berdasarkan id**

**Request:**
```
GET http://localhost:3000/api/movie/1
```

**Response:**
```json
{
  "success": true,
  "message": "Movie retrieved successfully",
  "data": {
    "id": 1,
    "title": "The Dark Knight",
    "image": "g1.png",
    "genre": "Action",
    "rating": 9.0,
    "status": "Selesai"
  }
}
```

### 3. POST /api/movie
**Menambahkan data movie**

**Request:**
```
POST http://localhost:3000/api/movie
Content-Type: application/json

{
  "title": "New Movie",
  "image": "g10.png",
  "genre": "Drama",
  "rating": 8.5,
  "status": "Belum Selesai"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Movie added successfully",
  "data": {
    "id": 6,
    "title": "New Movie",
    "image": "g10.png",
    "genre": "Drama",
    "rating": 8.5,
    "status": "Belum Selesai"
  }
}
```

### 4. PATCH /api/movie/:id
**Mengubah data berdasarkan id**

**Request:**
```
PATCH http://localhost:3000/api/movie/1
Content-Type: application/json

{
  "rating": 9.5,
  "status": "Selesai"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Movie updated successfully",
  "data": {
    "id": 1,
    "title": "The Dark Knight",
    "image": "g1.png",
    "genre": "Action",
    "rating": 9.5,
    "status": "Selesai"
  }
}
```

### 5. DELETE /api/movie/:id
**Menghapus data berdasarkan id**

**Request:**
```
DELETE http://localhost:3000/api/movie/1
```

**Response:**
```json
{
  "success": true,
  "message": "Movie deleted successfully"
}
```

### 6. POST /api/auth/register
**Registrasi user baru**

**Request:**
```
POST http://localhost:3000/api/auth/register
Content-Type: application/json

{
  "fullname": "John Doe",
  "username": "johndoe",
  "password": "password123",
  "email": "john@example.com"
}
```

**Response (Success - 201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "fullname": "John Doe",
    "username": "johndoe",
    "email": "john@example.com",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

**Response (Error - 409 jika username/email sudah ada):**
```json
{
  "success": false,
  "message": "Username already exists"
}
```

### 7. POST /api/auth/login
**Login user dan mendapatkan JWT token**

**Request:**
```
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "fullname": "John Doe",
      "username": "johndoe",
      "email": "john@example.com"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Response (Error - 401 jika email/password salah):**
```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

## 🧪 Testing dengan Postman

### Setup Postman Collection

1. **Import Collection:**
   - Buka Postman
   - Buat collection baru dengan nama "Movie App API"
   - Tambahkan environment dengan variable:
     - `base_url`: `http://localhost:3000/api`

2. **Test setiap endpoint:**

   **GET All Movies:**
   - Method: `GET`
   - URL: `{{base_url}}/movies`
   - Send request

   **GET Movie by ID:**
   - Method: `GET`
   - URL: `{{base_url}}/movie/1`
   - Send request

   **POST Add Movie:**
   - Method: `POST`
   - URL: `{{base_url}}/movie`
   - Headers: `Content-Type: application/json`
   - Body (raw JSON):
     ```json
     {
       "title": "Test Movie",
       "image": "test.png",
       "genre": "Action",
       "rating": 8.0,
       "status": "Belum Selesai"
     }
     ```
   - Send request

   **PATCH Update Movie:**
   - Method: `PATCH`
   - URL: `{{base_url}}/movie/1`
   - Headers: `Content-Type: application/json`
   - Body (raw JSON):
     ```json
     {
       "rating": 9.0,
       "status": "Selesai"
     }
     ```
   - Send request

   **DELETE Movie:**
   - Method: `DELETE`
   - URL: `{{base_url}}/movie/1`
   - Send request

   **POST Register:**
   - Method: `POST`
   - URL: `{{base_url}}/auth/register`
   - Headers: `Content-Type: application/json`
   - Body (raw JSON):
     ```json
     {
       "fullname": "John Doe",
       "username": "johndoe",
       "password": "password123",
       "email": "john@example.com"
     }
     ```
   - Send request

   **POST Login:**
   - Method: `POST`
   - URL: `{{base_url}}/auth/login`
   - Headers: `Content-Type: application/json`
   - Body (raw JSON):
     ```json
     {
       "email": "john@example.com",
       "password": "password123"
     }
     ```
   - Send request

## 📁 Struktur Folder

```
server/
├── config/
│   └── database.js          # Konfigurasi koneksi database
├── services/
│   ├── movieService.js      # DML services (SELECT, INSERT, UPDATE, DELETE)
│   └── userService.js       # Authentication services (Register, Login)
├── routes/
│   ├── movieRoutes.js       # REST API endpoints untuk movies
│   └── userRoutes.js        # REST API endpoints untuk authentication
├── database/
│   └── schema.sql           # SQL schema untuk database
├── .env.example             # Contoh file environment variables
├── .env                     # File environment variables (buat sendiri)
├── server.js                # Entry point server
├── package.json             # Dependencies
└── README.md                # Dokumentasi
```

## 🔧 Services

### Movie Services
Semua operasi DML diimplementasikan di `services/movieService.js`:

- **SELECT:**
  - `getAllMovies()` - Mengambil semua movies
  - `getMovieById(id)` - Mengambil movie berdasarkan ID
  - `getMoviesByAttribute(attribute, value)` - Mengambil movies berdasarkan attribute

- **INSERT:**
  - `addMovie(movieData)` - Menambahkan movie baru

- **UPDATE:**
  - `updateMovie(id, movieData)` - Mengupdate movie berdasarkan ID

- **DELETE:**
  - `deleteMovie(id)` - Menghapus movie berdasarkan ID

### User Services
Authentication services diimplementasikan di `services/userService.js`:

- **REGISTER:**
  - `registerUser(userData)` - Registrasi user baru dengan password yang di-encrypt menggunakan bcrypt

- **LOGIN:**
  - `loginUser(loginData)` - Login user dan generate JWT token jika email dan password valid

## ⚠️ Troubleshooting

### Database Connection Error
- Pastikan MySQL service sudah running
- Cek konfigurasi di file `.env` (host, user, password, port, database name)
- Pastikan database `movie_app` sudah dibuat
- Pastikan tabel `movies` dan `users` sudah dibuat (jalankan `schema.sql`)

### Port Already in Use
- Ubah PORT di file `.env` ke port lain (contoh: 3001)
- Atau hentikan proses yang menggunakan port 3000

### CORS Error
- Pastikan middleware `cors()` sudah diaktifkan di `server.js`
- Jika masih error, tambahkan konfigurasi CORS yang lebih spesifik

## 📝 Catatan

- Semua endpoint menggunakan prefix `/api`
- Response menggunakan format JSON dengan struktur `{ success, message, data }`
- Error handling sudah diimplementasikan di setiap endpoint
- Database menggunakan connection pool untuk efisiensi

