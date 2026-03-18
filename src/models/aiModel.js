const db = require('../config/database');

class AIModel {
    // CREATE - Simpan interaksi baru
    async saveInteraction(prompt, response, modelUsed) {
        try {
            const [result] = await db.execute(
                'INSERT INTO ai_interactions (prompt, response, model_used) VALUES (?, ?, ?)',
                [prompt, response, modelUsed]
            );
            return { 
                id: result.insertId, 
                prompt, 
                response, 
                model_used: modelUsed 
            };
        } catch (error) {
            console.error('❌ Error saving interaction:', error.message);
            throw error;
        }
    }

    // READ - Dapatkan semua interaksi
    async getAllInteractions() {
        try {
            const [rows] = await db.execute(
                'SELECT * FROM ai_interactions ORDER BY created_at DESC'
            );
            return rows;
        } catch (error) {
            console.error('❌ Error getting interactions:', error.message);
            throw error;
        }
    }

    // READ - Dapatkan interaksi by ID
    async getInteractionById(id) {
        try {
            const [rows] = await db.execute(
                'SELECT * FROM ai_interactions WHERE id = ?', 
                [id]
            );
            return rows[0];
        } catch (error) {
            console.error('❌ Error getting interaction:', error.message);
            throw error;
        }
    }

    // DELETE - Hapus interaksi
    async deleteInteraction(id) {
        try {
            const [result] = await db.execute(
                'DELETE FROM ai_interactions WHERE id = ?', 
                [id]
            );
            return result.affectedRows > 0;
        } catch (error) {
            console.error('❌ Error deleting interaction:', error.message);
            throw error;
        }
    }

    // DELETE ALL - Hapus semua interaksi (hati-hati!)
    async deleteAllInteractions() {
        try {
            const [result] = await db.execute('DELETE FROM ai_interactions');
            return result.affectedRows;
        } catch (error) {
            console.error('❌ Error deleting all interactions:', error.message);
            throw error;
        }
    }

    // COUNT - Hitung total interaksi
    async countInteractions() {
        try {
            const [rows] = await db.execute('SELECT COUNT(*) as total FROM ai_interactions');
            return rows[0].total;
        } catch (error) {
            console.error('❌ Error counting interactions:', error.message);
            throw error;
        }
    }
}

module.exports = new AIModel();