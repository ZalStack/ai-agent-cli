const express = require('express');
const readline = require('readline');
const aiController = require('./src/controllers/aiController');
const aiRoutes = require('./src/routes/aiRoutes');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/', aiRoutes);

// Setup readline untuk terminal interface
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

// Fungsi untuk menampilkan header
function showHeader() {
    console.log('\n' + '╔══════════════════════════════════════╗');
    console.log('║     🤖 AI AGENT CLI WITH GROQ      ║');
    console.log('╚══════════════════════════════════════╝');
    console.log(`🔑 API Key: ${process.env.GROQ_API_KEY ? '✅' : '❌'}`);
    console.log(`🤖 Model  : ${process.env.GROQ_MODEL || 'llama-3.3-70b-versatile'}`);
    console.log(`🌐 Server  : http://localhost:${port}`);
}

// Fungsi untuk menampilkan menu
function showMenu() {
    console.log('\n' + '╔══════════════════════════════════════╗');
    console.log('║            MENU UTAMA               ║');
    console.log('╠══════════════════════════════════════╣');
    console.log('║ 1. Kirim prompt ke AI                ║');
    console.log('║ 2. Lihat semua interaksi              ║');
    console.log('║ 3. Lihat detail interaksi             ║');
    console.log('║ 4. Hapus interaksi                    ║');
    console.log('║ 5. Hapus SEMUA interaksi              ║');
    console.log('║ 6. Cek model yang tersedia            ║');
    console.log('║ 7. Cek status aplikasi                ║');
    console.log('║ 8. Keluar                             ║');
    console.log('╚══════════════════════════════════════╝');
    rl.question('Pilih menu (1-8): ', handleMenu);
}

// Fungsi untuk handle menu
async function handleMenu(choice) {
    switch(choice.trim()) {
        case '1':
            rl.question('\n📝 Masukkan prompt: ', async (prompt) => {
                await aiController.sendPrompt(prompt);
                setTimeout(showMenu, 1000);
            });
            break;
            
        case '2':
            await aiController.getAllInteractions();
            setTimeout(showMenu, 1000);
            break;
            
        case '3':
            rl.question('\n🔍 Masukkan ID interaksi: ', async (id) => {
                await aiController.getInteractionDetail(parseInt(id));
                setTimeout(showMenu, 1000);
            });
            break;
            
        case '4':
            rl.question('\n🗑️  Masukkan ID interaksi yang akan dihapus: ', async (id) => {
                await aiController.deleteInteraction(parseInt(id));
                setTimeout(showMenu, 1000);
            });
            break;
            
        case '5':
            console.log('\n⚠️  PERINGATAN: Ini akan menghapus SEMUA interaksi!');
            rl.question('Ketik "HAPUS SEMUA" untuk konfirmasi: ', async (confirm) => {
                if (confirm === 'HAPUS SEMUA') {
                    await aiController.deleteAllInteractions();
                } else {
                    console.log('❌ Penghapusan dibatalkan');
                }
                setTimeout(showMenu, 1000);
            });
            break;
            
        case '6':
            console.log('\n🔍 Mengecek model yang tersedia...');
            try {
                const { exec } = require('child_process');
                exec('node src/utils/checkModels.js', (error, stdout, stderr) => {
                    if (error) {
                        console.error('❌ Error:', error.message);
                    } else {
                        console.log(stdout);
                    }
                    setTimeout(showMenu, 2000);
                });
            } catch (error) {
                console.error('❌ Error:', error.message);
                setTimeout(showMenu, 1000);
            }
            break;
            
        case '7':
            await aiController.checkStatus();
            setTimeout(showMenu, 1000);
            break;
            
        case '8':
            console.log('\n👋 Terima kasih! Sampai jumpa!');
            console.log('═══════════════════════════════════════\n');
            rl.close();
            process.exit(0);
            break;
            
        default:
            console.log('❌ Pilihan tidak valid. Pilih 1-8');
            setTimeout(showMenu, 1000);
    }
}

// Validasi awal sebelum server start
function validateConfig() {
    let valid = true;
    
    console.log('\n🔍 Validasi Konfigurasi...');
    
    // Cek API Key
    if (!process.env.GROQ_API_KEY) {
        console.error('❌ GROQ_API_KEY tidak ditemukan di file .env!');
        valid = false;
    } else if (!process.env.GROQ_API_KEY.startsWith('gsk_')) {
        console.error('❌ Format GROQ_API_KEY tidak valid! Harus dimulai dengan "gsk_"');
        valid = false;
    } else {
        console.log('✅ API Key: Valid');
    }
    
    // Cek Model
    if (!process.env.GROQ_MODEL) {
        console.log('⚠️  GROQ_MODEL tidak diset, akan menggunakan default');
        process.env.GROQ_MODEL = 'llama-3.3-70b-versatile';
    }
    console.log(`✅ Model: ${process.env.GROQ_MODEL}`);
    
    // Cek Database config
    if (!process.env.DB_HOST || !process.env.DB_USER || !process.env.DB_NAME) {
        console.error('❌ Konfigurasi database tidak lengkap di file .env!');
        valid = false;
    } else {
        console.log('✅ Database config: Lengkap');
    }
    
    return valid;
}

// Start server
if (validateConfig()) {
    app.listen(port, () => {
        showHeader();
        console.log('\n🚀 Server berhasil dijalankan!');
        console.log('📝 Gunakan menu di bawah untuk berinteraksi dengan AI');
        
        // Inisialisasi AI Controller
        aiController.initGrokClient().then(() => {
            showMenu();
        });
    });
} else {
    console.error('\n❌ Validasi gagal. Perbaiki konfigurasi di file .env');
    console.log('PORT=3000');
    console.log('DB_HOST=localhost');
    console.log('DB_USER=root');
    console.log('DB_PASSWORD=yourpassword');
    console.log('DB_NAME=ai_agent_db');
    console.log('GROQ_API_KEY=gsk_your_api_key_here');
    console.log('GROQ_MODEL=llama-3.3-70b-versatile');
    process.exit(1);
}

// Handle error
process.on('uncaughtException', (error) => {
    console.error('\n❌ Uncaught Exception:', error);
    console.log('💡 Restart aplikasi dengan npm run dev');
});

process.on('unhandledRejection', (error) => {
    console.error('\n❌ Unhandled Rejection:', error);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('\n\n👋 Menerima sinyal interrupt, menutup aplikasi...');
    console.log('👋 Sampai jumpa!');
    rl.close();
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('\n\n👋 Menerima sinyal termination, menutup aplikasi...');
    rl.close();
    process.exit(0);
});