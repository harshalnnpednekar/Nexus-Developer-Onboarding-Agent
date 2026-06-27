const { getClient, getOrCreateCollection, COLLECTION_NAME } = require('../vectordb/chromaClient');

let embedderInstance = null;

async function initializeEmbedder() {
    if (!embedderInstance) {
        const { pipeline } = await import('@xenova/transformers');
        embedderInstance = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
    }
    return embedderInstance;
}

async function embedQuery(queryText) {
    const embedder = await initializeEmbedder();
    const output = await embedder(queryText, { pooling: 'mean', normalize: true });
    return Array.from(output.data);
}

async function retrieveRelevantChunks(query, topK = 4, filterFilename = null) {
    const queryEmbedding = await embedQuery(query);
    const collection = await getOrCreateCollection(COLLECTION_NAME);

    const results = await collection.query({
        queryEmbeddings: [queryEmbedding],
        nResults: topK,
        where: filterFilename ? { filename: filterFilename } : undefined
    });

    const formattedResults = [];

    if (results.distances && results.distances[0]) {
        for (let i = 0; i < results.distances[0].length; i++) {
            const distance = results.distances[0][i];
            const relevanceScore = 1 - distance; // Chroma returns cosine distance

            if (relevanceScore >= 0.3) {
                formattedResults.push({
                    text: results.documents[0][i],
                    source: results.metadatas[0][i].source,
                    filename: results.metadatas[0][i].filename,
                    relevanceScore: relevanceScore,
                    chunkIndex: i
                });
            }
        }
    }

    // Sort descending by score
    formattedResults.sort((a, b) => b.relevanceScore - a.relevanceScore);

    return formattedResults;
}

function buildContextString(chunks) {
    let contextString = '';
    const citations = [];

    for (const chunk of chunks) {
        contextString += `SOURCE: ${chunk.source}\n${chunk.text}\n\n`;
        citations.push({
            source: chunk.source,
            filename: chunk.filename,
            relevanceScore: chunk.relevanceScore
        });
    }

    return { contextString, citations };
}

async function retrieveForPersona(query, persona) {
    try {
        let topK = 5;
        let adjustedQuery = query;

        if (persona && persona.role) {
            // Based on persona.role, intelligently adjust the query or just fetch top 5 chunks.
            const role = persona.role.toLowerCase();
            if (role === 'backend') {
                adjustedQuery = `Backend implementation, setup guides, architecture documentation. ${query}`;
            } else if (role === 'frontend') {
                adjustedQuery = `Frontend implementation, React, Flutter, UI design. ${query}`;
            } else {
                adjustedQuery = `${persona.role} context. ${query}`;
            }
        }

        const chunks = await retrieveRelevantChunks(adjustedQuery, topK);
        const { contextString, citations } = buildContextString(chunks);
        return { contextString, citations };
    } catch (error) {
        console.warn("⚠️ RAG retrieval failed (ChromaDB may be offline). Continuing without context:", error.message);
        return { contextString: '', citations: [] };
    }
}

module.exports = {
    initializeEmbedder,
    embedQuery,
    retrieveRelevantChunks,
    buildContextString,
    retrieveForPersona
};
