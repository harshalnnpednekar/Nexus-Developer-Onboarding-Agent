const express = require('express');
const router = express.Router();
const personaService = require('../services/personaService');

/**
 * GET /api/analytics/overview
 * Returns global metrics for the HR Dashboard.
 */
router.get('/overview', async (req, res) => {
    try {
        const sessions = await personaService.listAllSessions();
        const completedCount = sessions.filter(s => s.status === 'completed').length;
        
        // Calculate average sentiment and completion time
        let totalSentiment = 0;
        let totalTime = 0;
        
        sessions.forEach(s => {
            const history = s.sentimentHistory || [];
            const lastVal = history.length > 0 ? (history[history.length - 1]?.score ?? 0.5) : 0.5;
            totalSentiment += lastVal;
            
            if (s.status === 'completed' && s.completedAt && s.createdAt) {
                const start = new Date(s.createdAt);
                const end = new Date(s.completedAt);
                totalTime += Math.round((end - start) / (1000 * 60));
            }
        });

        const avgSentiment = sessions.length > 0 ? totalSentiment / sessions.length : 0.5;
        const avgTime = completedCount > 0 ? Math.round(totalTime / completedCount) : 0;

        // Mock ROI/Predictive data for dashboard polish
        res.json({
            totalSessions: sessions.length,
            completedSessions: completedCount,
            averageSentiment: avgSentiment,
            averageTime: avgTime,
            activeNow: sessions.filter(s => s.status === 'in_progress').length,
            efficiencyGain: "+24%",
            retentionPrediction: "High"
        });
    } catch (err) {
        console.error("❌ Analytics Overview Error:", err);
        res.status(500).json({ error: "Failed to fetch analytics" });
    }
});

module.exports = router;
