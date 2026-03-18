const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');

// Middleware untuk logging request
router.use((req, res, next) => {
    console.log(`📡 ${req.method} ${req.url}`);
    next();
});

// Route: Cek API Apakah berfungsi apa tidak ?
router.get('/health', (req, res) => {
    res.json({
        success: true,
        status: 'OK',
        message: 'AI Agent API is running',
        timestamp: new Date().toISOString(),
        model: process.env.GROQ_MODEL,
        apiKey: process.env.GROQ_API_KEY ? '✅ Tersedia' : '❌ Tidak ada'
    });
});

// Route: Kirim prompt ke AI
router.post('/chat', async (req, res) => {
    try {
        const { prompt } = req.body;
        
        // Validasi input
        if (!prompt) {
            return res.status(400).json({
                success: false,
                message: 'Prompt tidak boleh kosong'
            });
        }

        if (prompt.length < 3) {
            return res.status(400).json({
                success: false,
                message: 'Prompt terlalu pendek (minimal 3 karakter)'
            });
        }

        const result = await aiController.sendPrompt(prompt);
        
        if (result.success) {
            res.json({
                success: true,
                message: 'Prompt berhasil diproses',
                data: result.data
            });
        } else {
            res.status(500).json({
                success: false,
                message: result.error || 'Gagal memproses prompt'
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Route: Dapatkan semua interaksi
router.get('/interactions', async (req, res) => {
    try {
        const interactions = await aiController.getAllInteractions();
        res.json({
            success: true,
            count: interactions.length,
            data: interactions
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Route: Dapatkan detail interaksi by ID
router.get('/interactions/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        // Validasi ID
        if (isNaN(id)) {
            return res.status(400).json({
                success: false,
                message: 'ID harus berupa angka'
            });
        }

        const interaction = await aiController.getInteractionDetail(id);
        
        if (interaction) {
            res.json({
                success: true,
                data: interaction
            });
        } else {
            res.status(404).json({
                success: false,
                message: `Interaksi dengan ID ${id} tidak ditemukan`
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Route: Hapus interaksi
router.delete('/interactions/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        // Validasi ID
        if (isNaN(id)) {
            return res.status(400).json({
                success: false,
                message: 'ID harus berupa angka'
            });
        }

        const deleted = await aiController.deleteInteraction(id);
        
        if (deleted) {
            res.json({
                success: true,
                message: `Interaksi dengan ID ${id} berhasil dihapus`
            });
        } else {
            res.status(404).json({
                success: false,
                message: `Interaksi dengan ID ${id} tidak ditemukan atau gagal dihapus`
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Route: Hapus semua interaksi (hati-hati!)
router.delete('/interactions', async (req, res) => {
    try {
        const { confirm } = req.query;
        
        if (confirm !== 'YES') {
            return res.status(400).json({
                success: false,
                message: 'Konfirmasi diperlukan. Gunakan ?confirm=YES'
            });
        }

        const deleted = await aiController.deleteAllInteractions();
        
        res.json({
            success: true,
            message: `Semua interaksi berhasil dihapus (${deleted} data)`
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Route: Cek status
router.get('/status', async (req, res) => {
    try {
        await aiController.checkStatus();
        res.json({
            success: true,
            message: 'Cek status di terminal'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Route: Cek model tersedia
router.get('/models', async (req, res) => {
    try {
        const apiKey = process.env.GROQ_API_KEY;
        const client = new (require('../utils/grokClient'))(apiKey);
        const models = await client.getAvailableModels();
        
        res.json({
            success: true,
            count: models.length,
            current_model: process.env.GROQ_MODEL,
            models: models
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;