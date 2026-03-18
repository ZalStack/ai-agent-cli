
```markdown
# 🤖 AI Agent CLI dengan Groq AI

Project AI Agent menggunakan Node.js, Express, MySQL, dan Groq AI dengan konsep MVC tanpa view. Semua interaksi dilakukan melalui terminal.

## 📋 DAFTAR ISI
- [Fitur](#fitur)
- [Teknologi](#teknologi)
- [Struktur Folder](#struktur-folder)
- [Cara Mendapatkan API Key Groq](#cara-mendapatkan-api-key-groq)
- [Cara Instalasi](#cara-instalasi)
- [Konfigurasi Database](#konfigurasi-database)
- [Model AI yang Direkomendasikan](#model-ai-yang-direkomendasikan)
- [Cara Penggunaan](#cara-penggunaan)
- [REST API](#rest-api)
- [Troubleshooting](#troubleshooting)

## ✨ FITUR

- ✅ Kirim prompt ke AI (Groq API)
- ✅ CRUD interaksi dengan database MySQL
- ✅ Terminal-based interactive menu
- ✅ MVC Architecture
- ✅ REST API endpoints
- ✅ Error handling lengkap
- ✅ Cek model yang tersedia
- ✅ Update setting real-time

## 🛠️ TEKNOLOGI

- **Node.js** v14+
- **Express.js** - Web framework
- **MySQL** v5.7+
- **Groq AI API** - AI provider
- **Axios** - HTTP client
- **dotenv** - Environment variables

## 📁 STRUKTUR FOLDER

```
ai-agent-cli/
├── src/
│   ├── controllers/
│   │   └── aiController.js
│   ├── models/
│   │   └── aiModel.js
│   ├── routes/
│   │   └── aiRoutes.js
│   ├── config/
│   │   └── database.js
│   └── utils/
│       ├── grokClient.js
│       └── checkModels.js
├── .env
├── .gitignore
├── package.json
├── server.js
└── README.md
```

## 🔑 CARA MENDAPATKAN API KEY GROQ

### 1. Daftar/Login ke Groq Console
- Buka website [GroqCloud Console](https://console.groq.com)
- Klik **Sign Up** jika belum punya akun, atau **Login** jika sudah

### 2. Buat API Key
- Setelah login, klik menu **API Keys** di sidebar kiri
- Klik tombol **+ Create API Key**
- Masukkan **nama** untuk API Key (contoh: "AI Agent Project")
- Klik **Submit**

### 3. Salin API Key
- Setelah dibuat, akan muncul API Key (format: `gsk_...`)
- **SALIN DAN SIMPAN** API Key tersebut di tempat aman
- *Perhatian: API Key hanya ditampilkan sekali, jika hilang harus buat baru*

### 4. Info Penting
- Groq menyediakan **free tier** dengan limit tertentu
- API Key bersifat rahasia, jangan pernah dishare atau di-commit ke GitHub

## 🚀 CARA INSTALASI

### 1. Clone atau Buat Project

```bash
mkdir ai-agent-cli
cd ai-agent-cli
npm init -y
```

### 2. Install Dependencies

```bash
npm install express mysql2 dotenv axios
npm install -D nodemon
```

### 3. Setup File Environment

Buat file `.env` di root folder project:

```env
# Server Configuration
PORT=3000

# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=ai_agent_db

# Groq API Configuration (ISI DENGAN API KEY ANDA!)
GROQ_API_KEY=ISI API KEY ANDA
GROQ_MODEL=llama-3.3-70b-versatile
GROQ_API_URL=https://api.groq.com/openai/v1/chat/completions
```

**⚠️ PENTING:** 
- Ganti `yourpassword` dengan password MySQL Anda
- API Key sudah terisi dengan key yang Anda berikan
- File `.env` jangan pernah di-commit ke GitHub (sudah di .gitignore)

### 4. Login ke MySQL Server

```bash
# Login ke MySQL
mysql -u root -p
```

```sql
-- Buat database
CREATE DATABASE IF NOT EXISTS ai_agent_db;
USE ai_agent_db;

-- Buat tabel interactions 
CREATE TABLE IF NOT EXISTS ai_interactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    prompt TEXT NOT NULL,
    response TEXT,
    model_used VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Cek hasil
SHOW TABLES;
EXIT;
```

### 5. Jalankan Aplikasi

```bash
# Development mode
npm run dev

# Production mode
npm start
```

## 🗄️ PERINTAH DATABASE

### Melihat Semua Interaksi
```sql
USE ai_agent_db;
SELECT * FROM ai_interactions ORDER BY created_at DESC;
```

### Mencari Interaksi Berdasarkan Prompt
```sql
SELECT * FROM ai_interactions WHERE prompt LIKE '%hello%';
```

### Menghapus Interaksi Lama
```sql
DELETE FROM ai_interactions WHERE created_at < DATE_SUB(NOW(), INTERVAL 30 DAY);
```

### Backup Interaksi
```sql
SELECT * INTO OUTFILE '/tmp/backup_interactions.sql'
FROM ai_interactions;
```

## 🤖 MODEL AI YANG DIREKOMENDASIKAN

### Model yang PASTI Bekerja

| Model | Kecepatan | Context | Keterangan |
|-------|-----------|---------|------------|
| **`llama-3.3-70b-versatile`** | Cepat | 131072 | ✅ **PALING STABIL - DEFAULT** |
| `llama-3.1-8b-instant` | Sangat Cepat | 131072 | Untuk tugas ringan |
| `qwen/qwen3-32b` | Sedang | 131072 | Alternatif bagus |

### Cara Ganti Model
Edit file `.env` dan ubah nilai `GROQ_MODEL`:

```env
GROQ_MODEL=llama-3.3-70b-versatile  # Recommended
# GROQ_MODEL=llama-3.1-8b-instant   # Alternatif cepat
# GROQ_MODEL=qwen/qwen3-32b          # Alternatif lain
```

### Cara Cek Model Tersedia

```bash
node src/utils/checkModels.js
```

Atau melalui menu aplikasi: **Menu 5**

## 📝 CARA PENGGUNAAN

### Jalankan Aplikasi

```bash
npm run dev
```

### Menu Interaktif

```
╔══════════════════════════════════════╗
║            MENU UTAMA               ║
╠══════════════════════════════════════╣
║ 1. Kirim prompt ke AI                ║
║ 2. Lihat semua interaksi              ║
║ 3. Lihat detail interaksi             ║
║ 4. Hapus interaksi                    ║
║ 5. Hapus SEMUA interaksi              ║
║ 6. Cek model yang tersedia            ║
║ 7. Cek status aplikasi                ║
║ 8. Keluar                             ║
╚══════════════════════════════════════╝
Pilih menu (1-8): 
```

### Contoh Penggunaan

**Kirim Prompt (Menu 1):**
```
Masukkan prompt: give me syntax hello world in golang?

📤 Mengirim prompt ke Groq AI (Model: llama-3.3-70b-versatile)...
✅ Response dari AI:
====================
package main

import "fmt"

func main() {
    fmt.Println("Hello, World!")
}
====================
📝 ID Interaksi: 1
```

**Lihat Semua Interaksi (Menu 2):**
```
📋 DAFTAR SEMUA INTERAKSI:
==========================
ID: 1
Prompt: give me syntax hello world in golang?
Model: llama-3.3-70b-versatile
Waktu: 2026-03-19 01:35:22
--------------------------
```

## 🌐 REST API

### Base URL
```
http://localhost:3000
```

### Endpoints

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/health` | Cek kesehatan server |
| POST | `/chat` | Kirim prompt ke AI |
| GET | `/interactions` | Dapatkan semua interaksi |
| GET | `/interactions/:id` | Dapatkan detail interaksi |
| DELETE | `/interactions/:id` | Hapus interaksi |

### Contoh API Call

```bash
# Kirim prompt
curl -X POST http://localhost:3000/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Hello, what is AI?"}'

# Lihat interaksi
curl http://localhost:3000/interactions

# Lihat detail interaksi
curl http://localhost:3000/interactions/1

# Hapus interaksi
curl -X DELETE http://localhost:3000/interactions/1
```

## 🎉 SELAMAT MENCOBA!
**Happy Coding!** 🚀
```

