const { ChromaClient } = require('chromadb');

const client = new ChromaClient({
    path: "http://localhost:8000"
});

const COLLECTION_NAME = 'nexusonboard_kb';

const getClient = () => {
    return client;
};

const getOrCreateCollection = async (name) => {
    try {
        console.log(`🚀 Attempting to get or create collection: ${name}...`);

        try {
            const existingCollection = await client.getCollection({ name });
            // If the collection doesn't have the explicit cosine metric, recreate it
            if (!existingCollection.metadata || existingCollection.metadata["hnsw:space"] !== "cosine") {
                console.log(`⚠️ Collection ${name} has incorrect distance metric. Deleting for recreation...`);
                await client.deleteCollection({ name });
            }
        } catch (e) {
            // Collection doesn't exist yet, proceed
        }

        const collection = await client.getOrCreateCollection({
            name: name,
            metadata: { "hnsw:space": "cosine" }
        });
        console.log(`✅ Successfully connected to or created collection: ${name}`);
        return collection;
    } catch (error) {
        console.error(`❌ Failed to get or create collection: ${name}`, error);
        throw error;
    }
};

module.exports = {
    getClient,
    getOrCreateCollection,
    COLLECTION_NAME
};
