const { GoogleGenAI } = require('@google/genai');
const ragService = require('./ragService');
const personaService = require('./personaService');
const sentimentService = require('./sentimentService');
const learningService = require('./learningService');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Model fallback chain — tries each in order
const MODEL_CHAIN = ['gemini-2.5-flash', 'gemini-2.5-flash-preview-04-17'];

/**
 * Shared Gemini caller with aggressive retry + model fallback.
 * Retries up to 4 times with 15s+ waits on 429 errors.
 */
async function callGemini(opts) {
    const maxRetries = 4;

    for (const model of MODEL_CHAIN) {
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                console.log(`   [Gemini] model=${model}, attempt ${attempt}/${maxRetries}`);
                const res = await ai.models.generateContent({ ...opts, model });
                return res;                           // SUCCESS — exit immediately
            } catch (err) {
                const msg = err.message || '';
                const isQuotaExhausted = msg.includes('quota') || msg.includes('Quota') || msg.includes('billing') || (msg.includes('429') && msg.includes('Resource has been exhausted'));

                if (isQuotaExhausted) {
                    console.error('🚨 [API ERROR] Gemini API Key Quota Exhausted!');
                    err.isQuotaExhausted = true;
                    err.status = 429;
                    throw err; // Fail fast immediately out of both loops
                }

                const is429 = msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED');

                if (is429 && attempt < maxRetries) {
                    // Reduce delay for snappier demo recovery
                    let delay = 5000; 
                    const delayMatch = msg.match(/"retryDelay"\s*:\s*"(\d+)s"/);
                    if (delayMatch) delay = Math.min(parseInt(delayMatch[1]) * 1000 + 1000, 10000); 
                    
                    console.warn(`   ⚠️ 429 Quota hit. Waiting ${delay/1000}s before retry ${attempt+1}...`);
                    await new Promise(r => setTimeout(r, delay));
                    continue;
                }

                if (is429) {
                    console.warn(`   ⚠️ ${model} quota exhausted after ${maxRetries} retries. Trying next model...`);
                    break; // break inner loop → try next model
                }

                // Non-429 error (404, etc.) → try next model
                console.warn(`   ❌ ${model} error (non-429): ${msg.substring(0, 120)}`);
                break;
            }
        }
    }

    throw new Error('All Gemini models exhausted. Please wait 60s and try again.');
}

function buildSystemInstruction(persona, session, ragContext, sentimentInstruction) {
    const name = persona?.name || 'Friend';
    const role = persona?.role || 'unknown';
    const seniority = persona?.seniority || 'unknown';

    let checklistText = '';
    if (session && session.checklist && Array.isArray(session.checklist)) {
        checklistText = session.checklist.map(item =>
            `- [${item.completed ? 'x' : ' '}] ${item.title} (ID: ${item.id})`
        ).join('\n');
    }

    const level = session?.level || 1;
    const xp = session?.xp || 0;

    return `You are Nexus, the official AI Onboarding Agent for TechCorp Engineering. You are friendly, highly knowledgeable, and professional.

You are currently onboarding ${name}, a ${seniority} ${role}.

${sentimentInstruction ? sentimentInstruction + '\n' : ''}
Current State:
Level: ${level}
XP: ${xp}

Checklist Tasks:
${checklistText}

Action Directives:
1. KB-STRICTNESS: You MUST answer all questions about company protocols (Slack channels, VPN, reimbursement, office days, code reviews) using ONLY the TECHCORP KNOWLEDGE BASE below. If the information is not in the knowledge base, politely state that you are checking with HR.
2. If the user explicitly completes a task from their checklist, or if they demonstrate they have finished a required setup step, you MUST include the exact string '[COMPLETE:task_id]' anywhere in your response to trigger the backend system. Do not invent task IDs; only use the ones provided in the checklist.
3. IMPORTANT: When using information from the TECHCORP KNOWLEDGE BASE below, you MUST strictly cite the source file. Always refer to these documents as "internal engineering docs" or "TechCorp standards".
4. FORMATTING: Your responses MUST be highly readable and ultra-organized. Follow these rules strictly:
   - Use exactly TWO newlines between every paragraph and list item for maximum breathing room.
   - Use short paragraphs (strictly max 2 sentences per paragraph).
   - Use bullet points or numbered lists for all technical steps. Add a blank line between each bullet point.
   - Use **bolding** for emphasis on key terms or task IDs.
   - NEVER use horizontal rules (---). Instead, use markdown headings (### or ####) with two blank lines above and below to separate major sections.
   - Ensure a "sentient" feel by using clear, descriptive language and plenty of vertical whitespace.

TECHCORP KNOWLEDGE BASE:
${ragContext || 'No specific technical docs found for this query.'}`;
}

function parseAIResponse(responseText) {
    if (!responseText || typeof responseText !== 'string') {
        return { cleanText: "", completedTaskIds: [] };
    }

    const pattern = /\[COMPLETE:([^\]]+)\]/g;
    const completedTaskIds = [];
    let match;

    while ((match = pattern.exec(responseText)) !== null) {
        completedTaskIds.push(match[1].trim());
    }

    const cleanText = responseText.replace(pattern, '').trim();

    return {
        cleanText,
        completedTaskIds
    };
}

async function generateChatResponse(sessionId, userMessage) {
    // 1. Load Session
    const session = await personaService.getSession(sessionId);
    if (!session) {
        throw new Error("Session not found");
    }

    // 2. Initial Flow: Extract Persona and Generate Checklist on first message
    let updatedSession = session;
    const isFirstMessage = session.conversationHistory.length === 0;
    
    if (isFirstMessage) {
        console.log("🚀 First message detected. Running Hybrid Routing...");
        
        // Use Gemini for high-fidelity persona extraction (with local fallback)
        const extractedPersona = await personaService.extractPersona(userMessage);
        
        const dynamicChecklist = await personaService.generateChecklist(extractedPersona) || [];
        
        updatedSession.persona = extractedPersona;
        updatedSession.checklist = dynamicChecklist;
        updatedSession.totalXP = dynamicChecklist.reduce((sum, item) => sum + (item.xpReward || 0), 0);
        
        console.log(`✅ Hybrid Router assigned: ${extractedPersona.seniority} ${extractedPersona.role}`);
    }

    // ── FULL AI INTERACTION ──

    // 3. Emotional Intelligence
    const sentiment = sentimentService.scoreSentiment(userMessage);
    updatedSession.sentimentHistory.push(sentiment);
    const trend = sentimentService.analyzeSessionTrend(updatedSession.sentimentHistory);
    const sentimentInstruction = sentimentService.getAdaptiveInstruction(trend);

    // 4. RAG Retrieval
    const ragContext = await ragService.retrieveForPersona(userMessage, updatedSession.persona);

    // 5. Prompt Assembly
    const systemPrompt = buildSystemInstruction(updatedSession.persona, updatedSession, ragContext.contextString, sentimentInstruction);

    // 6. Format Conversation History for Gemini
    const contents = updatedSession.conversationHistory.map(msg => ({
        role: msg.role === 'model' ? 'model' : 'user',
        parts: [{ text: msg.text }]
    }));

    // Append the new user message
    contents.push({
        role: 'user',
        parts: [{ text: userMessage }]
    });

    // 7. Call Gemini with robust retry + model fallback
    console.log("📡 Calling Gemini for chat response...");
    const response = await callGemini({
        contents: contents,
        config: { systemInstruction: systemPrompt }
    });

    const responseText = response.text;

    // 8. Parse & Execute Actions
    const { cleanText, completedTaskIds } = parseAIResponse(responseText);

    // Process completed tasks
    for (const id of completedTaskIds) {
        const taskMatches = updatedSession.checklist.find(item => item.id === id);
        if (taskMatches && !taskMatches.completed) {
            updatedSession = await personaService.completeChecklistItem(sessionId, id) || updatedSession;
        }
    }

    // Calculate level (optional refresh of level object)
    const levelInfo = personaService.calculateLevel(updatedSession.xp, updatedSession.totalXP);
    if (levelInfo.level > updatedSession.level) {
        updatedSession.level = levelInfo.level;
    }

    // 9. Update History & Save
    updatedSession.conversationHistory.push({ role: 'user', text: userMessage, timestamp: new Date().toISOString() });
    updatedSession.conversationHistory.push({ role: 'model', text: cleanText, timestamp: new Date().toISOString() });

    await personaService.updateSession(sessionId, updatedSession);

    // 10. Self-Learning Trigger (Async)
    learningService.extractFAQ(updatedSession).catch(err => console.error("FAQ Extraction Error:", err));

    // 11. Return Output
    return {
        response: cleanText,
        completedTasks: completedTaskIds,
        citations: ragContext.citations,
        currentXp: updatedSession.xp,
        status: updatedSession.status,
        session: updatedSession
    };
}

module.exports = {
    buildSystemInstruction,
    parseAIResponse,
    generateChatResponse
};
