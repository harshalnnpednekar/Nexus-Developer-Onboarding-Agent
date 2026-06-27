const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { verifyToken } = require('../middleware/authMiddleware');
const ragService = require('../services/ragService');
const personaService = require('../services/personaService');
const agentService = require('../services/agentService');

router.post('/test-rag', async (req, res) => {
    try {
        const { query } = req.body;
        if (!query) {
            return res.status(400).json({ success: false, error: 'query string is required' });
        }

        const chunks = await ragService.retrieveRelevantChunks(query, 3);
        const { contextString, citations } = ragService.buildContextString(chunks);

        return res.json({
            success: true,
            contextString,
            citations
        });
    } catch (error) {
        console.error("Error in test-rag route:", error);
        return res.status(500).json({ success: false, error: 'Internal Server Error' });
    }
});

router.post('/detect-persona', async (req, res) => {
    try {
        const { message } = req.body;
        if (!message) {
            return res.status(400).json({ success: false, error: "Message is required" });
        }

        const persona = await personaService.extractPersona(message);
        return res.json({ success: true, persona });
    } catch (error) {
        console.error("Error in detect-persona route:", error);
        if (error.isQuotaExhausted || error.status === 429) {
            return res.status(429).json({ success: false, error: "API Quota Exhausted" });
        }
        return res.status(500).json({ success: false, error: "Failed to detect persona" });
    }
});

router.post('/start', verifyToken, async (req, res) => {
    try {
        const { persona } = req.body;
        if (!persona) {
            return res.status(400).json({ success: false, error: "Persona is required" });
        }

        const sessionId = uuidv4();
        const userId = req.user?.id || null;
        const email = req.user?.email || null;
        
        const session = await personaService.initializeSession(sessionId, persona, userId, email);
        
        return res.json({ success: true, sessionId: session.sessionId, session });
    } catch (error) {
        console.error("❌ Error in start route:", error);
        if (error.isQuotaExhausted || error.status === 429) {
            return res.status(429).json({ success: false, error: "API Quota Exhausted" });
        }
        return res.status(500).json({ success: false, error: "Failed to initialize onboarding session" });
    }
});

router.post('/chat', verifyToken, async (req, res) => {
    try {
        const { sessionId, message } = req.body;
        if (!sessionId || !message) {
            return res.status(400).json({ success: false, error: "sessionId and message are required" });
        }

        const result = await agentService.generateChatResponse(sessionId, message);
        return res.json({ success: true, ...result });
    } catch (error) {
        console.error("Error in chat route:", error);
        if (error.isQuotaExhausted || error.status === 429) {
            return res.status(429).json({ success: false, error: "API Quota Exhausted" });
        }
        return res.status(500).json({ success: false, error: "Failed to generate chat response" });
    }
});

router.post('/update', verifyToken, async (req, res) => {
    try {
        const { sessionId, updates } = req.body;
        if (!sessionId || !updates) {
            return res.status(400).json({ success: false, error: "sessionId and updates are required" });
        }

        const result = await personaService.updateSession(sessionId, updates);
        return res.json({ success: true, session: result });
    } catch (error) {
        console.error("Error in update route:", error);
        return res.status(500).json({ success: false, error: "Failed to update session" });
    }
});

module.exports = router;
