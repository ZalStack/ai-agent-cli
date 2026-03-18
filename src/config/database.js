const mysql = require('mysql2');
require('dotenv').config();

// Buat koneksi pool ke database
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Ubah ke promise-based
const promisePool = pool.promise();

module.exports = promisePool;