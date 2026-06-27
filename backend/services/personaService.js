const { GoogleGenAI } = require('@google/genai');
const Session = require('../models/Session');

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const MODEL_NAME = 'gemini-2.5-flash';

const personaSystemInstruction = `You are a persona extraction engine. Extract structured information from employee introductions. 
Always respond with valid JSON matching the following schema:
{
  "name": "string (first name or 'Friend')",
  "role": "string",
  "seniority": "intern | junior | senior | unknown",
  "techStack": ["array of technologies"]
}`;

/**
 * Helper: call Gemini with retry on 429
 */
async function callWithRetry(opts, maxRetries = 3) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            console.log(`   [PersonaService] Gemini call attempt ${attempt}/${maxRetries}`);
            return await ai.models.generateContent(opts);
        } catch (err) {
            const msg = err.message || '';
            const isQuotaExhausted = msg.includes('quota') || msg.includes('Quota') || msg.includes('billing') || (msg.includes('429') && msg.includes('Resource has been exhausted'));
            
            if (isQuotaExhausted) {
                console.error('🚨 [API ERROR] Gemini API Key Quota Exhausted!');
                err.isQuotaExhausted = true;
                err.status = 429;
                throw err;
            }

            const is429 = msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED');
            
            if (is429 && attempt < maxRetries) {
                let delay = 15000;
                const delayMatch = msg.match(/"retryDelay"\s*:\s*"(\d+)s"/);
                if (delayMatch) delay = parseInt(delayMatch[1]) * 1000 + 2000;
                console.warn(`   ⚠️ PersonaService 429. Waiting ${delay/1000}s...`);
                await new Promise(r => setTimeout(r, delay));
                continue;
            }
            throw err;
        }
    }
}

/**
 * Local keyword-based persona extraction — used as fast fallback when Gemini is unavailable
 */
function extractPersonaLocally(message) {
    const lower = message.toLowerCase();
    
    let role = 'unknown';
    let seniority = 'unknown';
    
    if (lower.includes('backend'))       role = 'Backend Developer';
    else if (lower.includes('frontend')) role = 'Frontend Developer';
    else if (lower.includes('devops'))   role = 'DevOps Engineer';
    else if (lower.includes('fullstack') || lower.includes('full stack') || lower.includes('full-stack')) role = 'Full Stack Developer';
    else if (lower.includes('data'))     role = 'Data Engineer';
    else if (lower.includes('ml') || lower.includes('machine learning') || lower.includes('ai')) role = 'ML Engineer';
    
    if (lower.includes('intern'))        seniority = 'intern';
    else if (lower.includes('junior'))   seniority = 'junior';
    else if (lower.includes('senior'))   seniority = 'senior';
    else if (lower.includes('lead'))     seniority = 'senior';
    
    // Support common demo roles with precision
    if (lower.includes('backend') && lower.includes('intern')) role = 'Backend Intern';
    else if (lower.includes('backend')) role = 'Backend Developer';
    else if (lower.includes('frontend')) role = 'Frontend Developer';
    else if (lower.includes('junior'))   seniority = 'junior';
    else if (lower.includes('senior'))   seniority = 'senior';
    else if (lower.includes('lead'))     seniority = 'senior';
    
    // Try to extract a name
    let name = 'Friend';
    const nameMatch = lower.match(/(?:i'?m|my name is|i am|this is)\s+([a-z]+)/i);
    if (nameMatch) name = nameMatch[1].charAt(0).toUpperCase() + nameMatch[1].slice(1);
    
    console.log(`   🔧 Local persona extraction: ${seniority} ${role} (${name})`);
    return { name, role, seniority, techStack: [] };
}

async function extractPersona(userMessage) {
    // ── FAST-PATH: Try local extraction first ──
    const local = extractPersonaLocally(userMessage);
    if (local.role !== 'unknown') {
        console.log("⚡ Fast-Path Persona Extraction: Success (Role Identified)");
        return local;
    }

    try {
        const response = await callWithRetry({
            model: MODEL_NAME,
            contents: userMessage,
            config: {
                systemInstruction: personaSystemInstruction,
                responseMimeType: "application/json"
            }
        });

        const responseText = response.text;
        const persona = JSON.parse(responseText);
        
        return {
            name: persona.name || "Friend",
            role: persona.role || "unknown",
            seniority: persona.seniority || "unknown",
            techStack: persona.techStack || []
        };

    } catch (error) {
        console.error("❌ Gemini persona extraction failed:", error.message?.substring(0, 100));
        return {
            name: "Friend",
            role: "unknown",
            seniority: "unknown",
            techStack: []
        };
    }
}

const standardChecklists = {
    Backend_Intern: [
        "Setup corporate email and Slack (Est. 1h)",
        "Setup 2FA on Google Workspace and GitHub (Est. 30m)",
        "Install nvm, Node.js 20 LTS, and configure IDE (Est. 1h)",
        "Clone main-api repository and run npm install (Est. 1h)",
        "Schedule 1:1 with [Backend EM Name] (Est. 30m)",
        "Complete starter ticket TC-101 (Est. 4h)"
    ],
    Backend_Senior: [
        "Setup 2FA and VPN access (Est. 1h)",
        "Clone main-api, auth-service, and data-pipeline (Est. 1h)",
        "Spin up local development environment via docker-compose up (Est. 1h)",
        "Review Architecture Documentation and Engineering Standards (Est. 2h)",
        "Schedule 1:1 with [Backend EM Name] (Est. 30m)",
        "Complete starter ticket TC-102 (Est. 4h)"
    ],
    Frontend: [
        "Setup 2FA and Slack access (Est. 1h)",
        "Install Node.js and preferred IDE extensions (Est. 1h)",
        "Clone web-client and setup Vite dev server (Est. 1h)",
        "Review UI component library documentation (Est. 2h)",
        "Schedule 1:1 with [Frontend EM Name] (Est. 30m)",
        "Complete starter ticket TC-103 (Est. 4h)"
    ],
    DevOps: [
        "Setup 2FA, VPN, and AWS IAM user credentials (Est. 2h)",
        "Install Docker Desktop, kubectl, and AWS CLI (Est. 1h)",
        "Clone infrastructure repository (Est. 30m)",
        "Review GitHub Actions workflows and EKS cluster mappings (Est. 2h)",
        "Schedule 1:1 with [DevOps EM Name] (Est. 30m)",
        "Complete starter ticket TC-104 (Est. 4h)"
    ],
    General: [
        "Complete initial orientation module (Est. 1h)",
        "Review company security & privacy policies (Est. 1h)",
        "Configure local workstation and VPN access (Est. 1h)"
    ]
};

function formatChecklist(tasks) {
    return tasks.map((task, index) => ({
        id: `task_${index + 1}`,
        title: task,
        category: "setup",
        xpReward: 100,
        completed: false,
        required: true
    }));
}

async function generateChecklist(persona) {
    const role = (persona.role || '').toLowerCase();
    
    // ── BLUEPRINT-FIRST STRATEGY: Use curated, KB-aligned templates ──
    if (role.includes('backend') && (role.includes('intern') || persona.seniority === 'intern')) {
        console.log("💎 Using KB Blueprint: Backend Intern");
        return formatChecklist(standardChecklists.Backend_Intern);
    }
    
    if (role.includes('backend') && (role.includes('senior') || role.includes('sr'))) {
        console.log("💎 Using KB Blueprint: Backend Senior");
        return formatChecklist(standardChecklists.Backend_Senior);
    }

    if (role.includes('frontend') || role.includes('web') || role.includes('client')) {
        console.log("💎 Using KB Blueprint: Frontend");
        return formatChecklist(standardChecklists.Frontend);
    }
    
    if (role.includes('devops') || role.includes('infrastructure') || role.includes('cloud')) {
        console.log("💎 Using KB Blueprint: DevOps");
        return formatChecklist(standardChecklists.DevOps);
    }

    // ── GENAI FALLBACK: Create KB-Grounded roadmap for unique roles ──
    try {
        console.log(`🧠 Generating KB-Grounded roadmap for ${role}...`);
        const techStackStr = (persona.techStack || []).join(', ');
        const prompt = `Create a professional 5-step engineering onboarding checklist for a new ${seniority} ${role} at [Company Name].
        
        CRITICAL: Your response MUST align with [Company Name]'s "Employee Persona Standards":
        1. Focus on environment setup (OS, tools).
        2. Reference code review guidelines (2 approvals required).
        3. Include a "Starter Ticket" for their specific field.
        4. Tech stack: ${techStackStr}.
        
        Return ONLY a JSON array of 5 concise, actionable mission strings.`;

        const response = await callWithRetry({
            model: MODEL_NAME,
            contents: prompt,
            config: {
                responseMimeType: "application/json"
            }
        });

        const tasks = JSON.parse(response.text);
        if (Array.isArray(tasks) && tasks.length > 0) {
            console.log(`✅ AI successfully crafted ${tasks.length} custom missions.`);
            return formatChecklist(tasks);
        }
    } catch (error) {
        console.error("❌ High-fidelity checklist generation failed:", error.message?.substring(0, 100));
    }

    // Ultimate fallback if GenAI fails (e.g. timeout)
    return formatChecklist(standardChecklists.General);
}

function generatePersonalizedChecklist(persona) {
    // This is now handled by the async generateChecklist
    return []; // Placeholder for compatibility
}

async function initializeSession(sessionId, persona, userId = null, email = null) {
    // ── SESSION IDEMPOTENCY: Check for existing session by userId ──
    if (userId) {
        const existing = await Session.findOne({ where: { userId } });
        if (existing) {
            console.log(`🔄 Resuming existing session for user: ${userId}`);
            return existing.toJSON();
        }
    }

    let checklist = [];
    let totalXP = 0;

    if (persona && persona.role !== 'unknown') {
        checklist = await generateChecklist(persona);
        totalXP = (checklist || []).reduce((sum, item) => sum + (item.xpReward || 0), 0);
    } else {
        console.log("⏳ Unknown persona detected. Delaying roadmap generation...");
    }

    // Compatibility check for persona
    const finalizedPersona = { ...persona };
    if (finalizedPersona.name && (!finalizedPersona.customData || !finalizedPersona.customData.name)) {
        finalizedPersona.customData = { ...finalizedPersona.customData, name: finalizedPersona.name };
    }

    const session = await Session.create({
        sessionId,
        userId,
        email,
        persona: finalizedPersona,
        checklist: checklist || [],
        conversationHistory: [],
        sentimentHistory: [],
        xp: 0,
        level: 1,
        totalXP,
        status: "in_progress",
    });

    return session.toJSON();
}

async function getSession(sessionId) {
    const session = await Session.findByPk(sessionId);
    return session ? session.toJSON() : null;
}

async function getSessionByUserId(userId) {
    const session = await Session.findOne({ where: { userId } });
    return session ? session.toJSON() : null;
}

async function updateSession(sessionId, updates) {
    const session = await Session.findByPk(sessionId);
    if (!session) return null;
    session.set(updates);
    const updated = await session.save();
    return updated.toJSON();
}

function calculateLevel(xp, totalXP) {
    const t = totalXP || 600;
    if (xp >= t) return { level: 4, levelName: "Champion", nextLevelXP: null };
    if (xp >= t * 0.5) return { level: 3, levelName: "Contributor", nextLevelXP: t };
    if (xp >= t * 0.25) return { level: 2, levelName: "Explorer", nextLevelXP: Math.ceil(t * 0.5) };
    return { level: 1, levelName: "Newcomer", nextLevelXP: Math.ceil(t * 0.25) };
}

async function completeChecklistItem(sessionId, itemId) {
    const sessionRecord = await Session.findByPk(sessionId);
    if (!sessionRecord) return null;

    const session = sessionRecord.toJSON();
    let totalRequired = 0;
    let completedRequired = 0;

    for (const item of session.checklist) {
        if (item.required) totalRequired++;

        if (item.id === itemId && !item.completed) {
            item.completed = true;
            item.completedAt = new Date().toISOString();
            session.xp += item.xpReward;
        }

        if (item.required && item.completed) {
            completedRequired++;
        }
    }

    if (totalRequired > 0 && completedRequired === totalRequired) {
        session.status = "completed";
        session.completedAt = new Date().toISOString();
    }

    await sessionRecord.update({ 
        checklist: session.checklist, 
        xp: session.xp, 
        status: session.status,
        completedAt: session.completedAt
    });

    return sessionRecord.toJSON();
}

async function listAllSessions() {
    try {
        const sessions = await Session.findAll({ 
            order: [['updatedAt', 'DESC']] 
        });
        return sessions.map(s => s.toJSON());
    } catch (err) {
        console.error("❌ Error listing sessions from DB:", err);
        return [];
    }
}

module.exports = {
    extractPersona,
    generateChecklist,
    generatePersonalizedChecklist,
    initializeSession,
    getSession,
    getSessionByUserId,
    updateSession,
    completeChecklistItem,
    calculateLevel,
    listAllSessions
};
