function scoreSentiment(text) {
    if (!text || typeof text !== 'string') return { score: 0, label: 'neutral', positiveCount: 0, negativeCount: 0, timestamp: new Date().toISOString() };

    const positiveWords = ['great', 'thanks', 'perfect', 'clear', 'done', 'yes', 'awesome', 'works', 'good', 'excellent'];
    const negativeWords = ['confused', 'stuck', 'error', 'broken', 'failed', 'help', 'wrong', 'slow', 'bug', 'bad'];

    const lowerText = text.toLowerCase();

    // Simple regex to extract word tokens
    const words = lowerText.match(/\b\w+\b/g) || [];

    let positiveCount = 0;
    let negativeCount = 0;

    for (const word of words) {
        if (positiveWords.includes(word)) positiveCount++;
        if (negativeWords.includes(word)) negativeCount++;
    }

    // Calculate base score
    let baseScore = (positiveCount - negativeCount) / (positiveCount + negativeCount + 1);

    // Apply pattern adjustments
    if (lowerText.includes('??')) {
        baseScore -= 0.2;
    }

    if (lowerText.includes("don't understand") || lowerText.includes("not working")) {
        baseScore -= 0.3;
    }

    if (lowerText.includes("got it") || lowerText.includes("makes sense")) {
        baseScore += 0.25;
    }

    // Clamp score between -1.0 and 1.0
    const score = Math.max(-1.0, Math.min(1.0, baseScore));

    // Determine label
    let label = 'neutral';
    if (score > 0.1) label = 'positive';
    else if (score < -0.1) label = 'negative';

    return {
        score,
        label,
        positiveCount,
        negativeCount,
        timestamp: new Date().toISOString()
    };
}

function analyzeSessionTrend(sentimentHistory) {
    if (!sentimentHistory || !Array.isArray(sentimentHistory) || sentimentHistory.length < 3) {
        return { trend: 'stable', isStruggling: false, isThriving: false, movingAvg3: 0 };
    }

    const len = sentimentHistory.length;
    const last3 = sentimentHistory.slice(len - 3);

    // Calculate average of the last 3 scores
    const currentAvg = last3.reduce((sum, item) => sum + item.score, 0) / 3;

    // Set default previous average assuming at least 4 items exist, else compare against standard base
    let prevAvg = 0;
    if (len >= 6) {
        const prev3 = sentimentHistory.slice(len - 6, len - 3);
        prevAvg = prev3.reduce((sum, item) => sum + item.score, 0) / 3;
    } else if (len >= 4) {
        // If we have 4 or 5 items, calculate previous average based on remaining older items
        const olderItems = sentimentHistory.slice(0, len - 3);
        prevAvg = olderItems.reduce((sum, item) => sum + item.score, 0) / olderItems.length;
    }

    let trend = 'stable';
    if (currentAvg > prevAvg + 0.1) {
        trend = 'improving';
    } else if (currentAvg < prevAvg - 0.1) {
        trend = 'declining';
    }

    const anyRecentDeepNegative = last3.some(item => item.score < -0.4);
    const isStruggling = anyRecentDeepNegative || (trend === 'declining' && currentAvg < -0.2);
    const isThriving = currentAvg > 0.5;

    return {
        trend,
        movingAvg3: currentAvg,
        isStruggling,
        isThriving
    };
}

function getAdaptiveInstruction(trendAnalysis) {
    if (!trendAnalysis) return "";

    if (trendAnalysis.isStruggling || trendAnalysis.movingAvg3 < -0.4) {
        return "STRICT DIRECTIVE: This employee is showing significant signs of confusion or frustration. You MUST be extremely encouraging and supportive. Simplify technical terms. Break steps into tiny actionable items. Use phrases like 'Take your time, we'll get through this together' or 'No worries at all, everyone finds this part tricky'. Focus on rebuilding their confidence.";
    }

    if (trendAnalysis.isThriving) {
        return "This employee is highly engaged and confident. Match their energy. You can be slightly more technical and concise. Celebrate their progress enthusiastically.";
    }

    if (trendAnalysis.trend === 'declining') {
        return "The employee's confidence seems to be dropping. Check in: ask 'How are you finding things so far? Is anything unclear?'";
    }

    return "";
}

module.exports = {
    scoreSentiment,
    analyzeSessionTrend,
    getAdaptiveInstruction
};
