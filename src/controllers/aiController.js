const aiModel = require('../models/aiModel');
const GrokClient = require('../utils/grokClient');
require('dotenv').config();

class AIController {
    constructor() {
        this.grokClient = null;
        this.initGrokClient();
    }

    // Inisialisasi Grok client
    async initGrokClient() {
        try {
            const apiKey = process.env.GROQ_API_KEY;
            const model = process.env.GROQ_MODEL;
            
            if (!apiKey) {
                console.error('❌ GROQ_API_KEY tidak ditemukan di file .env!');
                return false;
            }
            
            this.grokClient = new GrokClient(apiKey, model);
            
            // Test koneksi
            const test = await this.grokClient.testConnection();
            if (test.success) {
                console.log(`✅ Groq API connected. Model: ${model}`);
                return true;
            } else {
                console.error('❌ Gagal konek ke Groq API:', test.message);
                return false;
            }
        } catch (error) {
            console.error('❌ Error initializing Grok client:', error.message);
            return false;
        }
    }

    // Kirim prompt ke AI
    async sendPrompt(prompt) {
        try {
            // Cek apakah prompt kosong
            if (!prompt || prompt.trim() === '') {
                console.log('❌ Prompt tidak boleh kosong');
                return { success: false, error: 'Prompt kosong' };
            }

            // Inisialisasi ulang jika perlu
            if (!this.grokClient) {
                const inited = await this.initGrokClient();
                if (!inited) {
                    return { success: false, error: 'Gagal inisialisasi Groq client' };
                }
            }

            const model = process.env.GROQ_MODEL;
            console.log(`📤 Mengirim prompt ke Groq AI...`);
            console.log(`🤖 Model: ${model}`);
            console.log(`💬 Prompt: "${prompt.substring(0, 100)}${prompt.length > 100 ? '...' : ''}"`);
            
            // Kirim ke API
            const response = await this.grokClient.sendPrompt(prompt);
            
            // Simpan ke database
            const saved = await aiModel.saveInteraction(prompt, response, model);
            
            // Tampilkan response
            console.log('\n✅ RESPONSE DARI AI:');
            console.log('═══════════════════════════════════════');
            console.log(response);
            console.log('═══════════════════════════════════════');
            console.log(`📝 ID Interaksi: ${saved.id}`);
            console.log(`🤖 Model: ${model}`);
            console.log(`⏰ Waktu: ${new Date().toLocaleString()}`);
            
            return { success: true, data: saved };
        } catch (error) {
            console.error('\n❌ Error:', error.message);
            return { success: false, error: error.message };
        }
    }

    // Lihat semua interaksi
    async getAllInteractions() {
        try {
            const interactions = await aiModel.getAllInteractions();
            const total = await aiModel.countInteractions();
            
            if (interactions.length === 0) {
                console.log('\n📭 Belum ada interaksi');
                console.log('💡 Kirim prompt pertama Anda dengan menu 1');
                return [];
            }

            console.log('\n📋 DAFTAR SEMUA INTERAKSI');
            console.log(`📊 Total: ${total} interaksi`);
            console.log('═══════════════════════════════════════');
            
            interactions.forEach((inter, index) => {
                console.log(`\n🔹 Interaksi #${index + 1}`);
                console.log(`   ID: ${inter.id}`);
                console.log(`   Prompt: ${inter.prompt.substring(0, 70)}${inter.prompt.length > 70 ? '...' : ''}`);
                console.log(`   Model: ${inter.model_used}`);
                console.log(`   Waktu: ${inter.created_at}`);
                console.log('   ───────────────────────');
            });
            
            return interactions;
        } catch (error) {
            console.error('❌ Error:', error.message);
        }
    }

    // Lihat detail interaksi
    async getInteractionDetail(id) {
        try {
            // Validasi ID
            if (!id || isNaN(id)) {
                console.log('❌ ID harus berupa angka');
                return;
            }

            const interaction = await aiModel.getInteractionById(id);
            
            if (!interaction) {
                console.log(`❌ Interaksi dengan ID ${id} tidak ditemukan`);
                return;
            }

            console.log('\n📝 DETAIL INTERAKSI');
            console.log('═══════════════════════════════════════');
            console.log(`ID         : ${interaction.id}`);
            console.log(`Model      : ${interaction.model_used}`);
            console.log(`Dibuat     : ${interaction.created_at}`);
            console.log(`Diupdate   : ${interaction.updated_at}`);
            console.log('\n📨 PROMPT:');
            console.log('───────────────────────────────────────');
            console.log(interaction.prompt);
            console.log('\n💬 RESPONSE:');
            console.log('───────────────────────────────────────');
            console.log(interaction.response);
            console.log('═══════════════════════════════════════');
            
            return interaction;
        } catch (error) {
            console.error('❌ Error:', error.message);
        }
    }

    // Hapus interaksi
    async deleteInteraction(id) {
        try {
            // Validasi ID
            if (!id || isNaN(id)) {
                console.log('❌ ID harus berupa angka');
                return false;
            }

            // Cek apakah interaksi ada
            const interaction = await aiModel.getInteractionById(id);
            if (!interaction) {
                console.log(`❌ Interaksi dengan ID ${id} tidak ditemukan`);
                return false;
            }

            // Konfirmasi sebelum hapus
            const readline = require('readline');
            const rl = readline.createInterface({
                input: process.stdin,
                output: process.stdout
            });

            return new Promise((resolve) => {
                rl.question(`⚠️ Yakin ingin menghapus interaksi ID ${id}? (y/n): `, async (answer) => {
                    if (answer.toLowerCase() === 'y') {
                        const deleted = await aiModel.deleteInteraction(id);
                        if (deleted) {
                            console.log(`✅ Interaksi dengan ID ${id} berhasil dihapus`);
                            resolve(true);
                        } else {
                            console.log(`❌ Gagal menghapus interaksi`);
                            resolve(false);
                        }
                    } else {
                        console.log('❌ Penghapusan dibatalkan');
                        resolve(false);
                    }
                    rl.close();
                });
            });
        } catch (error) {
            console.error('❌ Error:', error.message);
            return false;
        }
    }

    // Hapus semua interaksi
    async deleteAllInteractions() {
        try {
            const total = await aiModel.countInteractions();
            
            if (total === 0) {
                console.log('📭 Tidak ada interaksi untuk dihapus');
                return false;
            }

            console.log(`⚠️ PERINGATAN: Anda akan menghapus ${total} interaksi!`);
            
            const readline = require('readline');
            const rl = readline.createInterface({
                input: process.stdin,
                output: process.stdout
            });

            return new Promise((resolve) => {
                rl.question(`Ketik 'HAPUS SEMUA' untuk konfirmasi: `, async (answer) => {
                    if (answer === 'HAPUS SEMUA') {
                        const deleted = await aiModel.deleteAllInteractions();
                        console.log(`✅ ${deleted} interaksi berhasil dihapus`);
                        resolve(true);
                    } else {
                        console.log('❌ Penghapusan dibatalkan');
                        resolve(false);
                    }
                    rl.close();
                });
            });
        } catch (error) {
            console.error('❌ Error:', error.message);
            return false;
        }
    }

    // Cek status koneksi dan model
    async checkStatus() {
        try {
            console.log('\n🔍 CEK STATUS APLIKASI');
            console.log('═══════════════════════════════════════');
            
            // Cek API Key
            const apiKey = process.env.GROQ_API_KEY;
            console.log(`🔑 API Key: ${apiKey ? '✅ Tersedia' : '❌ Tidak ada'}`);
            if (apiKey) {
                console.log(`   Format: ${apiKey.startsWith('gsk_') ? '✅ Valid' : '❌ Invalid (harus gsk_)'}`);
            }
            
            // Cek Model
            console.log(`🤖 Model: ${process.env.GROQ_MODEL || '❌ Tidak ada'}`);
            
            // Cek Database
            try {
                const total = await aiModel.countInteractions();
                console.log(`🗄️  Database: ✅ Terkoneksi (${total} interaksi)`);
            } catch (dbError) {
                console.log(`🗄️  Database: ❌ Gagal konek: ${dbError.message}`);
            }
            
            // Test Groq API
            if (this.grokClient) {
                const test = await this.grokClient.testConnection();
                console.log(`🌐 Groq API: ${test.success ? '✅ Online' : '❌ Offline'}`);
                if (test.success && test.models) {
                    console.log(`   Model tersedia: ${test.models.join(', ')}...`);
                }
            } else {
                console.log(`🌐 Groq API: ❌ Belum diinisialisasi`);
            }
            
            console.log('═══════════════════════════════════════\n');
        } catch (error) {
            console.error('❌ Error:', error.message);
        }
    }
}

module.exports = new AIController();