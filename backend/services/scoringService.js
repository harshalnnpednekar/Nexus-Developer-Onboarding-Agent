/**
 * Scoring Service
 * Calculates onboarding confidence scores and performance analytics.
 */

const calculateConfidenceScore = (session) => {
    if (!session) return null;

    // 1. Task Weight (60%): Percentage of completed checklist items
    const totalItems = session.checklist?.length || 0;
    const completedItems = session.checklist?.filter(item => item.completed).length || 0;
    const taskScore = totalItems > 0 ? (completedItems / totalItems) * 100 : 0;

    // 2. Sentiment Weight (25%): Average of sentimentHistory (mapped -1 to 1 -> 0 to 100)
    const sentimentHistory = session.analytics?.sentimentHistory || [];
    const avgSentiment = sentimentHistory.length > 0
        ? sentimentHistory.reduce((acc, val) => acc + val, 0) / sentimentHistory.length
        : 0;
    // Map -1..1 to 0..100: (avg + 1) * 50
    const sentimentScore = (avgSentiment + 1) * 50;

    // 3. Engagement Weight (15%): Detailed responses bonus
    // Calculation: Avg message length (capped at 500 chars) + frequency bonus
    const messages = session.conversationHistory || [];
    const userMessages = messages.filter(m => m.role === 'user');
    const avgLength = userMessages.length > 0
        ? userMessages.reduce((acc, m) => acc + (m.content?.length || 0), 0) / userMessages.length
        : 0;
    
    // Engagement score = (avgLength/300 * 70) + (userMessages.length/10 * 30) capped at 100
    const engagementScore = Math.min(
        100,
        (Math.min(avgLength, 300) / 300 * 70) + (Math.min(userMessages.length, 10) / 10 * 30)
    );

    // Final Weighted Score
    const finalScore = Math.round(
        (taskScore * 0.60) +
        (sentimentScore * 0.25) +
        (engagementScore * 0.15)
    );

    // Grading
    let grade = 'C';
    if (finalScore >= 90) grade = 'S';
    else if (finalScore >= 80) grade = 'A';
    else if (finalScore >= 70) grade = 'B';

    // Breakdown for report
    const breakdown = {
        tasks: {
            score: Math.round(taskScore),
            label: `${completedItems}/${totalItems} Items Completed`
        },
        sentiment: {
            score: Math.round(sentimentScore),
            label: avgSentiment > 0.3 ? 'Positive' : (avgSentiment < -0.3 ? 'Concerns Detected' : 'Neutral')
        },
        engagement: {
            score: Math.round(engagementScore),
            label: userMessages.length > 5 ? 'High' : 'Moderate'
        }
    };

    return {
        score: finalScore,
        grade,
        breakdown,
        timestamp: new Date().toISOString()
    };
};

/**
 * NLP Entity Extraction: Skill Mapping
 * Analyzes chat history for technical keywords and returns Recharts data.
 */
const extractTechnicalEntities = (messages = []) => {
    const techStacks = {
        'Python': [/python/i, /django/i, /flask/i, /fastapi/i, /pandas/i],
        'React': [/react/i, /nextjs/i, /remix/i, /tailwind/i, /frontend/i],
        'AWS/Cloud': [/aws/i, /azure/i, /gcp/i, /cloud/i, /s3/i, /lambda/i],
        'DevOps': [/docker/i, /kubernetes/i, /ci\/cd/i, /pipeline/i, /jenkins/i, /github actions/i],
        'Backend': [/node/i, /express/i, /sql/i, /postgres/i, /database/i, /api/i, /auth/i],
        'Tooling': [/git/i, /jira/i, /slack/i, /figma/i, /notion/i]
    };

    const userText = messages
        .filter(m => m.role === 'user')
        .map(m => m.text || m.content || '')
        .join(' ');

    console.log('--- DEBUG: nlp extraction ---');
    console.log('User Text Context:', userText);

    return Object.keys(techStacks).map(subject => {
        let frequency = 0;
        techStacks[subject].forEach(regex => {
            const matches = userText.match(new RegExp(regex, 'gi'));
            if (matches) {
                console.log(`Match found for ${subject}:`, matches);
                frequency += matches.length;
            }
        });

        // Normalize: 20 points per keyword mention, capped at 100
        const score = Math.min(100, frequency * 20 + (frequency > 0 ? 20 : 0));
        return { subject, A: score, fullMark: 100 };
    });
};

/**
 * Predictive Analytics: Flight Risk & Productivity
 */
const calculatePredictiveMetrics = (session) => {
    if (!session) return { flightRisk: 0, etpDays: 30 };

    const sentimentHistory = session.sentimentHistory || [];
    const checklist = session.checklist || [];
    const completedItems = checklist.filter(item => item.completed).length;
    const progress = checklist.length > 0 ? completedItems / checklist.length : 0;

    // 1. Flight Risk Model
    // Heuristic: High sentiment variance + Low progress = High Risk
    let risk = 0;
    if (sentimentHistory.length > 1) {
        const avg = sentimentHistory.reduce((a, b) => a + b, 0) / sentimentHistory.length;
        const squareDiffs = sentimentHistory.map(v => Math.pow(v - avg, 2));
        const variance = squareDiffs.reduce((a, b) => a + b, 0) / squareDiffs.length;
        
        // Variance typically 0-0.2. Normalize variance impact.
        risk += (variance * 200); 
    }
    
    risk += (1 - progress) * 30; // Up to 30% risk if no progress
    if (sentimentHistory.length > 0 && sentimentHistory[sentimentHistory.length - 1] < 0.4) {
        risk += 20; // Current bad mood penalty
    }

    const flightRisk = Math.min(100, Math.round(risk));

    // 2. Estimated Time to Productivity (ETP)
    // Base 30 days, reduced by XP, confidence, and progress
    const confidence = calculateConfidenceScore(session).score;
    const etpBase = 30;
    const etpDays = Math.max(2, Math.round(etpBase - (progress * 15) - (confidence / 100 * 10)));

    return { flightRisk, etpDays };
};

module.exports = {
    calculateConfidenceScore,
    extractTechnicalEntities,
    calculatePredictiveMetrics
};
