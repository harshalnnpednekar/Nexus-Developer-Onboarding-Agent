const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { getClient, getOrCreateCollection, COLLECTION_NAME } = require('./chromaClient');
const pdf = require('pdf-parse');

async function parsePDF(filePath) {
    try {
        const dataBuffer = fs.readFileSync(filePath);
        const data = await pdf(dataBuffer);
        return data.text;
    } catch (error) {
        console.error(`❌ Error parsing PDF ${filePath}:`, error);
        return "";
    }
}

function getFilesFromDirectory(directoryPath, extension = '.md') {
    try {
        if (!fs.existsSync(directoryPath)) {
            console.warn(`⚠️ Directory not found: ${directoryPath}`);
            return [];
        }
        return fs.readdirSync(directoryPath).filter(file => file.endsWith(extension));
    } catch (error) {
        console.error(`❌ Error reading directory ${directoryPath}:`, error);
        return [];
    }
}

function chunkDocument(content, filename, sourceName) {
    // Split primarily by double newlines (\n\n) or large chunks of whitespace
    const paragraphs = content.split(/\n\s*\n/);
    const chunks = [];

    for (const paragraph of paragraphs) {
        const text = paragraph.trim();
        // Filter out any chunks that are empty or less than 50 characters
        if (text && text.length >= 50) {
            chunks.push({
                id: uuidv4(),
                text: text,
                source: sourceName,
                filename: filename
            });
        }
    }

    return chunks;
}

async function main() {
    console.log("📦 Loading files...");
    const kbPath = path.join(__dirname, '..', 'knowledge_base');
    const pdfPath = path.join(__dirname, '..', 'data', 'pdfs');
    
    const mdFiles = getFilesFromDirectory(kbPath, '.md');
    const pdfFiles = getFilesFromDirectory(pdfPath, '.pdf');

    if (mdFiles.length === 0 && pdfFiles.length === 0) {
        console.log("⚠️ No markdown or PDF files found to ingest.");
        return;
    }

    let allChunks = [];
    
    // Process Markdown Files
    for (const file of mdFiles) {
        const filePath = path.join(kbPath, file);
        const content = fs.readFileSync(filePath, 'utf-8');
        const sourceName = file.replace('.md', '').split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
        const chunks = chunkDocument(content, file, sourceName);
        allChunks = allChunks.concat(chunks);
    }

    // Process PDF Files
    for (const file of pdfFiles) {
        const filePath = path.join(pdfPath, file);
        console.log(`📄 Parsing PDF: ${file}...`);
        const content = await parsePDF(filePath);
        const sourceName = file.replace('.pdf', '').split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
        const chunks = chunkDocument(content, file, sourceName);
        allChunks = allChunks.concat(chunks);
    }

    console.log(`📑 Found ${mdFiles.length} MDs and ${pdfFiles.length} PDFs, generated ${allChunks.length} chunks.`);

    // Dynamically import Transformers
    console.log("🚧 Initializing embedding model...");
    const { pipeline } = await import('@xenova/transformers');
    const embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');

    // Connect to ChromaDB and get the collection
    console.log("🔗 Connecting to ChromaDB...");
    const collection = await getOrCreateCollection(COLLECTION_NAME);

    // CRITICAL: Call collection.delete() first to wipe old data before re-ingesting
    console.log("🧹 Wiping old data to prevent duplicates...");
    try {
        await collection.delete();
    } catch (error) {
        // If collection.delete() throws without args (depending on chromadb version), delete manually
        const existing = await collection.get();
        if (existing && existing.ids && existing.ids.length > 0) {
            await collection.delete({ ids: existing.ids });
        }
    }

    console.log("🧠 Generating embeddings (this may take a minute)...");
    const ids = [];
    const embeddings = [];
    const documents = [];
    const metadatas = [];

    for (const chunk of allChunks) {
        const output = await embedder(chunk.text, { pooling: 'mean', normalize: true });
        const embedding = Array.from(output.data);

        ids.push(chunk.id);
        embeddings.push(embedding);
        documents.push(chunk.text);
        metadatas.push({
            source: chunk.source,
            filename: chunk.filename
        });
    }

    if (ids.length > 0) {
        console.log("💾 Storing embeddings in ChromaDB...");
        await collection.add({
            ids: ids,
            embeddings: embeddings,
            documents: documents,
            metadatas: metadatas
        });
        console.log(`✅ Successfully ingested ${ids.length} chunks!`);
    } else {
        console.log("⚠️ No valid chunks to ingest.");
    }
}

if (require.main === module) {
    main().catch(console.error);
}
