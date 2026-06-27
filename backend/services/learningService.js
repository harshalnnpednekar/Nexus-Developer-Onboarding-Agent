const fs = require('fs');
const path = require('path');
const { GoogleGenAI } = require('@google/genai');
const { getOrCreateCollection, COLLECTION_NAME } = require('../vectordb/chromaClient');

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const MODEL_NAME = 'gemini-2.5-flash';

/**
 * Extracts a helpful FAQ from a session's message history.
 */
const extractFAQ = async (session) => {
    try {
        if (!session.conversationHistory || session.conversationHistory.length === 0) return null;

        const chatHistory = session.conversationHistory.map(m => `${m.role.toUpperCase()}: ${m.text}`).join('\n');

        const prompt = `Analyze this onboarding chat. Identify one common question the user asked that would be helpful for future employees. 
        Return ONLY a JSON object with 'question' and 'answer' keys. 
        If nothing is useful, return null.

        CHAT HISTORY:
        ${chatHistory}`;

        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: prompt,
            config: {
                responseMimeType: "application/json"
            }
        });

        const faq = JSON.parse(response.text);
        if (faq && faq.question && faq.answer) {
            console.log("💎 Extracted new FAQ from session:", faq.question);
            await updateKnowledgeBase(faq);
            return faq;
        }
        return null;

    } catch (error) {
        console.error("❌ FAQ Extraction failed:", error.message);
        return null;
    }
};

/**
 * Injects the extracted FAQ into ChromaDB and logs it locally.
 */
const updateKnowledgeBase = async (faq) => {
    try {
        const faqText = `FAQ: ${faq.question}\nAnswer: ${faq.answer}`;
        const faqId = `learned-faq-${Date.now()}`;

        // 1. Log to physical file for judges
        const logPath = path.join(__dirname, '..', 'data', 'learned_faqs.json');
        let logs = [];
        if (fs.existsSync(logPath)) {
            logs = JSON.parse(fs.readFileSync(logPath, 'utf-8'));
        }
        logs.push({ ...faq, id: faqId, timestamp: new Date().toISOString() });
        fs.writeFileSync(logPath, JSON.stringify(logs, null, 2));

        // 2. Inject into ChromaDB
        console.log("🧠 Injecting learned FAQ into ChromaDB...");
        const { pipeline } = await import('@xenova/transformers');
        const embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
        
        const output = await embedder(faqText, { pooling: 'mean', normalize: true });
        const embedding = Array.from(output.data);

        const collection = await getOrCreateCollection(COLLECTION_NAME);
        await collection.add({
            ids: [faqId],
            embeddings: [embedding],
            documents: [faqText],
            metadatas: [{ 
                source: "AI Learned FAQ",
                filename: "learned_faqs.json",
                learnedAt: new Date().toISOString()
            }]
        });

        console.log("✅ KB Updated successfully with new FAQ.");
    } catch (error) {
        console.error("❌ Failed to update knowledge base:", error.message);
    }
};

module.exports = {
    extractFAQ,
    updateKnowledgeBase
};
