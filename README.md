# 🔧 Sistem Booking Sparepart Motor — Backend API

Backend REST API untuk sistem booking sparepart motor. User dapat melakukan booking sparepart secara online, kemudian mengambil barang langsung di toko.

## 🏗️ Teknologi

- **Runtime**: Node.js
- **Framework**: Express.js
- **ORM**: Sequelize
- **Database**: MySQL
- **Auth**: JWT (JSON Web Token)
- **Arsitektur**: MVC (Model-View-Controller)

## 📁 Struktur Folder

```
backend/
├── server.js                     # Entry point
├── .env                          # Environment variables
├── .sequelizerc                  # Konfigurasi path Sequelize CLI
└── src/
    ├── app.js                    # Setup Express & middleware
    ├── config/
    │   └── database.js           # Konfigurasi database
    ├── models/
    │   ├── index.js              # Inisialisasi Sequelize & asosiasi
    │   ├── user.js               # Model User
    │   ├── sparepart.js          # Model Sparepart
    │   ├── booking.js            # Model Booking
    │   └── bookingItem.js        # Model BookingItem
    ├── migrations/               # Migrasi database
    ├── seeders/                  # Data awal (admin & contoh sparepart)
    ├── controllers/
    │   ├── authController.js     # Register, Login, Profil
    │   ├── sparepartController.js # CRUD Sparepart
    │   ├── bookingController.js  # CRUD Booking & manajemen status
    │   └── userController.js     # Manajemen User (Admin)
    ├── middleware/
    │   ├── auth.js               # JWT authenticate, isAdmin, isUser
    │   └── validate.js           # Validasi request body
    └── routes/
        ├── index.js              # Agregasi semua route
        ├── authRoutes.js
        ├── sparepartRoutes.js
        ├── bookingRoutes.js
        └── userRoutes.js
```

## ⚙️ Setup & Instalasi

### 1. Install dependencies
```bash
npm install
```

### 2. Konfigurasi environment
Salin `.env.example` ke `.env` dan sesuaikan:
```bash
copy .env.example .env
```
Edit file `.env`:
```
DB_HOST=localhost
DB_PORT=3306
DB_NAME=booking_sparepart
DB_USER=root
DB_PASS=passwordmu
JWT_SECRET=ganti_dengan_string_rahasia_panjang
```

### 3. Buat database di MySQL
```sql
CREATE DATABASE booking_sparepart;
```

### 4. Jalankan migrasi
```bash
npm run migrate
```

### 5. Jalankan seeder (data awal)
```bash
npm run seed
```

### 6. Jalankan server
```bash
# Production
npm start

# Development (auto-restart)
npm run dev
```

---

## 📡 API Endpoints

### 🔐 Auth
| Method | URL | Akses | Keterangan |
|--------|-----|-------|------------|
| POST | `/api/auth/register` | Public | Registrasi user baru |
| POST | `/api/auth/login` | Public | Login (user/admin) |
| GET | `/api/auth/me` | Login | Data user yang sedang login |
| PUT | `/api/auth/profile` | Login | Update profil sendiri |

### 🔩 Sparepart
| Method | URL | Akses | Keterangan |
|--------|-----|-------|------------|
| GET | `/api/spareparts` | Login | List sparepart (search, filter, pagination) |
| GET | `/api/spareparts/:id` | Login | Detail sparepart |
| POST | `/api/spareparts` | Admin | Tambah sparepart |
| PUT | `/api/spareparts/:id` | Admin | Update sparepart |
| DELETE | `/api/spareparts/:id` | Admin | Nonaktifkan sparepart |
| PATCH | `/api/spareparts/:id/stok` | Admin | Update stok |

### 📋 Booking
| Method | URL | Akses | Keterangan |
|--------|-----|-------|------------|
| POST | `/api/bookings` | User | Buat booking baru |
| GET | `/api/bookings` | Login | List booking (user: milik sendiri, admin: semua) |
| GET | `/api/bookings/:id` | Login | Detail booking |
| PATCH | `/api/bookings/:id/status` | Admin | Update status booking |
| PATCH | `/api/bookings/:id/cancel` | User | Batalkan booking sendiri |

### 👤 User (Admin Only)
| Method | URL | Akses | Keterangan |
|--------|-----|-------|------------|
| GET | `/api/users` | Admin | List semua user |
| GET | `/api/users/:id` | Admin | Detail user |
| PUT | `/api/users/:id` | Admin | Update user |
| DELETE | `/api/users/:id` | Admin | Hapus user |

---

## 🔄 Alur Status Booking

```
menunggu ──► dikonfirmasi ──► siap_diambil ──► selesai
    │               │               │
    └───────────────┴───────────────┴──► dibatalkan
```

| Status | Keterangan |
|--------|------------|
| `menunggu` | Booking baru dibuat user, stok langsung di-reserve |
| `dikonfirmasi` | Admin menyetujui booking |
| `siap_diambil` | Admin sudah menyiapkan barang |
| `selesai` | User sudah mengambil barang |
| `dibatalkan` | Booking dibatalkan (stok dikembalikan) |

---

## 🔑 Akun Default (Seeder)

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@sparepart.com` | `admin123` |
| User | `budi@gmail.com` | `user123` |

---

## 📝 Contoh Request

### Login
```json
POST /api/auth/login
{
  "email": "budi@gmail.com",
  "password": "user123"
}
```

### Buat Booking
```json
POST /api/bookings
Authorization: Bearer <token>

{
  "tanggalAmbil": "2024-12-25",
  "catatan": "Tolong siapkan sebelum jam 10 pagi",
  "items": [
    { "sparepartId": 1, "jumlah": 2 },
    { "sparepartId": 3, "jumlah": 1 }
  ]
}
```

### Update Status (Admin)
```json
PATCH /api/bookings/1/status
Authorization: Bearer <admin-token>

{
  "status": "dikonfirmasi",
  "catatanAdmin": "Booking dikonfirmasi, silakan ambil sesuai jadwal"
}
```
