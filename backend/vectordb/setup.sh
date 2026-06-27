#!/bin/bash
echo "🚀 Starting ChromaDB setup..."
pip install chromadb
pip install "pydantic<2.0.0" --force-reinstall
echo "Starting ChromaDB server on port 8000..."
chroma run --host localhost --port 8000 --path ./chroma_data
