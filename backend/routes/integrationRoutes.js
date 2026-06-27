const express = require('express');
const router = express.Router();
const integrationService = require('../services/integrationService');
const { verifyToken } = require('../middleware/authMiddleware');

router.post('/provision', verifyToken, async (req, res) => {
    try {
        const user = req.user; // From verifyToken middleware
        
        console.log(`🚀 Starting multi-tool provisioning for: ${user.name} (${user.email})`);
        
        // Run all mock provisions concurrently
        const [slackResult, githubResult, jiraResult] = await Promise.all([
            integrationService.provisionSlack(user),
            integrationService.provisionGitHub(user),
            integrationService.assignJiraTicket(user)
        ]);

        return res.json({
            success: true,
            results: {
                slack: slackResult,
                github: githubResult,
                jira: jiraResult
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error("❌ Provisioning failed:", error);
        return res.status(500).json({ 
            success: false, 
            error: "Provisioning Sequence Interrupted",
            details: error.message 
        });
    }
});

module.exports = router;
