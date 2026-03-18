const axios = require('axios');
require('dotenv').config();

class GrokClient {
    constructor(apiKey = null, model = null) {
        this.apiKey = apiKey || process.env.GROQ_API_KEY;
        this.model = model || process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
        this.baseURL = process.env.GROQ_API_URL || 'https://api.groq.com/openai/v1/chat/completions';
        
        // Validasi API Key
        if (!this.apiKey) {
            console.error('❌ ERROR: GROQ_API_KEY tidak ditemukan di file .env!');
            console.error('📝 Silakan isi GROQ_API_KEY di file .env terlebih dahulu');
        }
        
        if (!this.apiKey?.startsWith('gsk_')) {
            console.error('❌ ERROR: Format GROQ_API_KEY tidak valid. Harus dimulai dengan "gsk_"');
        }
    }

    // Kirim prompt ke Groq API
    async sendPrompt(prompt) {
        try {
            console.log(`📤 Mengirim prompt ke Groq API dengan model: ${this.model}`);
            
            const response = await axios.post(
                this.baseURL,
                {
                    messages: [
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    model: this.model,
                    temperature: 0.7,
                    max_tokens: 1000
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            return response.data.choices[0].message.content;
        } catch (error) {
            // Tangani error dengan lebih baik
            if (error.response) {
                console.error('❌ Error Response dari Groq API:', error.response.data);
                
                // Beri saran berdasarkan error
                if (error.response.status === 401) {
                    console.error('💡 Saran: Cek API Key di file .env, mungkin expired atau tidak valid');
                } else if (error.response.status === 404) {
                    console.error('💡 Saran: Model tidak ditemukan. Cek model dengan "npm run check-models"');
                } else if (error.response.status === 429) {
                    console.error('💡 Saran: Rate limit exceeded. Tunggu beberapa saat');
                }
            } else if (error.request) {
                console.error('❌ No response dari Groq API:', error.message);
                console.error('💡 Saran: Cek koneksi internet Anda');
            } else {
                console.error('❌ Error:', error.message);
            }
            throw error;
        }
    }

    // Dapatkan daftar model yang tersedia
    async getAvailableModels() {
        try {
            const response = await axios.get('https://api.groq.com/openai/v1/models', {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`
                }
            });
            
            // Urutkan model berdasarkan nama
            const models = response.data.data.map(model => model.id).sort();
            return models;
        } catch (error) {
            console.error('❌ Error getting models:', error.message);
            return [];
        }
    }

    // Test koneksi ke Groq API
    async testConnection() {
        try {
            const models = await this.getAvailableModels();
            return {
                success: true,
                message: `✅ Koneksi berhasil. ${models.length} model tersedia`,
                models: models.slice(0, 5) // Tampilkan 5 model pertama
            };
        } catch (error) {
            return {
                success: false,
                message: '❌ Koneksi gagal: ' + error.message
            };
        }
    }
}

module.exports = GrokClient;