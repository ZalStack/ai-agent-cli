#!/usr/bin/env node

require('dotenv').config();
const GrokClient = require('./grokClient');

async function checkAvailableModels() {
    console.log('\n🔍 CEK MODEL GROQ API');
    console.log('═══════════════════════════════════════');
    
    try {
        const apiKey = process.env.GROQ_API_KEY;
        
        // Validasi API Key
        if (!apiKey) {
            console.error('❌ ERROR: GROQ_API_KEY tidak ditemukan di file .env!');
            console.log('\n📝 Cara mengatasi:');
            console.log('1. Buka file .env di folder project');
            console.log('2. Tambahkan baris: GROQ_API_KEY=gsk_your_api_key_here');
            console.log('3. Simpan file dan jalankan ulang');
            return;
        }

        if (!apiKey.startsWith('gsk_')) {
            console.error('❌ ERROR: Format API Key tidak valid!');
            console.log('📝 API Key Groq harus dimulai dengan "gsk_"');
            return;
        }

        console.log(`🔑 API Key: ${apiKey.substring(0, 10)}...${apiKey.substring(apiKey.length - 5)}`);
        
        // Inisialisasi client
        const client = new GrokClient(apiKey);
        
        console.log('⏳ Mengambil daftar model...');
        
        // Ambil daftar model
        const models = await client.getAvailableModels();
        
        if (models.length === 0) {
            console.log('\n❌ Tidak ada model yang ditemukan');
            console.log('💡 Kemungkinan masalah:');
            console.log('   - API Key tidak valid');
            console.log('   - Koneksi internet bermasalah');
            console.log('   - Akun Groq bermasalah');
            return;
        }

        console.log(`\n📋 DAFTAR MODEL (${models.length} model ditemukan):`);
        console.log('═══════════════════════════════════════');
        
        // Kelompokkan model berdasarkan prefix
        const grouped = {};
        models.forEach(model => {
            const prefix = model.split('/')[0];
            if (!grouped[prefix]) grouped[prefix] = [];
            grouped[prefix].push(model);
        });

        // Tampilkan model per kelompok
        for (const [prefix, modelList] of Object.entries(grouped)) {
            console.log(`\n📁 ${prefix.toUpperCase()}:`);
            modelList.forEach((model, index) => {
                const isRecommended = model.includes('llama-3.3-70b') || model.includes('mixtral');
                const mark = isRecommended ? '✅' : '  ';
                console.log(`   ${mark} ${index + 1}. ${model}`);
            });
        }

        // Tampilkan rekomendasi
        console.log('\n💡 REKOMENDASI MODEL:');
        console.log('═══════════════════════════════════════');
        console.log('1️⃣  llama-3.3-70b-versatile  (PALING STABIL - RECOMMENDED)');
        console.log('2️⃣  llama-3.1-8b-instant     (Cepat untuk tugas ringan)');
        console.log('3️⃣  mixtral-8x7b-32768       (Jika masih tersedia)');
        
        console.log('\n📝 Cara mengganti model:');
        console.log('1. Buka file .env');
        console.log('2. Ubah GROQ_MODEL=llama-3.3-70b-versatile');
        console.log('3. Restart aplikasi');
        
        // Tampilkan model saat ini
        const currentModel = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
        const isCurrentAvailable = models.includes(currentModel);
        console.log(`\n🔧 Model saat ini: ${currentModel} ${isCurrentAvailable ? '✅' : '❌'}`);
        if (!isCurrentAvailable) {
            console.log('⚠️  Model saat ini TIDAK tersedia! Segera ganti dengan model di atas.');
        }

    } catch (error) {
        console.error('\n❌ ERROR:', error.message);
        console.log('\n💡 Troubleshooting:');
        console.log('1. Cek koneksi internet');
        console.log('2. Pastikan API Key valid');
        console.log('3. Coba lagi nanti');
    }
    
    console.log('═══════════════════════════════════════\n');
}

// Jalankan jika dipanggil langsung
if (require.main === module) {
    checkAvailableModels();
}

module.exports = checkAvailableModels;