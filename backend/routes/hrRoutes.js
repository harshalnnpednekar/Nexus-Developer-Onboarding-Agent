const express = require('express');
const router = express.Router();
const personaService = require('../services/personaService');
const sentimentService = require('../services/sentimentService');
const scoringService = require('../services/scoringService');
const emailService = require('../services/emailService');
const learningService = require('../services/learningService');

/**
 * GET /api/hr/sessions
 * Returns all active and completed onboarding sessions with attached trend analytics.
 */
router.get('/sessions', async (req, res) => {
    try {
        const sessions = await personaService.listAllSessions();
        const simplifiedSessions = sessions.map(session => {
            const trend = sentimentService.analyzeSessionTrend(session.sentimentHistory);
            const nlpSkills = scoringService.extractTechnicalEntities(session.conversationHistory || []);
            const predictive = scoringService.calculatePredictiveMetrics(session);
            
            // Calculate time taken for completed sessions
            let timeOnboarding = 0;
            if (session.status === 'completed' && session.completedAt && session.createdAt) {
                const start = new Date(session.createdAt);
                const end = new Date(session.completedAt);
                timeOnboarding = Math.round((end - start) / (1000 * 60)); // Minutes
            }

            return {
                ...session,
                timeOnboarding,
                analytics: {
                    ...trend,
                    nlpSkills,
                    ...predictive
                }
            };
        });
        res.json(simplifiedSessions);
    } catch (err) {
        console.error("❌ HR Sessions Error:", err);
        res.status(500).json({ error: "Failed to fetch sessions" });
    }
});

/**
 * GET /api/hr/session/:sessionId
 * Returns full data for a specific session ID.
 */
router.get('/session/:sessionId', async (req, res) => {
    try {
        const session = await personaService.getSession(req.params.sessionId);
        if (!session) return res.status(404).json({ error: "Session not found" });
        res.json(session);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch session detail" });
    }
});

/**
 * POST /api/hr/email
 * Triggers HR email flag for a session.
 */
router.post('/email', async (req, res) => {
    try {
        const { sessionId } = req.body;
        if (!sessionId) return res.status(400).json({ error: "SessionID required" });

        const session = await personaService.getSession(sessionId);
        if (!session) return res.status(404).json({ error: "Session not found" });

        // Calculate intel
        const scoreData = scoringService.calculateConfidenceScore(session);
        
        // Extract real user data from persona
        const userPersona = {
            name: session.persona?.name || session.persona?.customData?.name || "Employee",
            role: session.persona?.role || "Developer"
        };

        // Determine recipient (employee email or HR default)
        const recipientEmail = session.email || process.env.HR_EMAIL || 'recipient@example.com';

        // Send Email via Resend
        const emailResult = await emailService.sendCompletionEmail(userPersona, session, scoreData, recipientEmail);

        if (emailResult.success) {
            session.hrEmailSent = true;
            session.finalScore = scoreData.score;
            session.finalGrade = scoreData.grade;
            await personaService.updateSession(sessionId, session);
            
            // PS-03 Bonus: Background learning and FAQ extraction
            learningService.extractFAQ(session).catch(err => console.error("Learning Service Error:", err));

            res.json({ success: true, score: scoreData.score, grade: scoreData.grade });
        } else {
            res.status(500).json({ error: "Email delivery failed", details: emailResult.error });
        }
    } catch (err) {
        console.error("❌ HR Email Route Error:", err);
        res.status(500).json({ error: "Failed to process intelligence report" });
    }
});

module.exports = router;
