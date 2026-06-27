const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { verifyToken } = require('../middleware/authMiddleware');

const SESSIONS_DIR = path.join(__dirname, '../data/sessions');

/**
 * GET /api/user/session
 * Find the user's active session from the sessions directory
 */
router.get('/session', verifyToken, async (req, res) => {
    try {
        const userSession = await personaService.getSessionByUserId(req.user.id);

        if (userSession) {
            return res.json({ 
                activeSession: true, 
                data: userSession 
            });
        } else {
            return res.json({ activeSession: false });
        }
    } catch (err) {
        console.error('Error finding user session:', err);
        res.status(500).json({ message: 'Error retrieving session progress' });
    }
});

module.exports = router;
