import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ChromaClient } from "chromadb";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const datasetsDir = path.join(__dirname, "datasets");

const chromaConfig = {
  host: process.env.CHROMA_HOST || "127.0.0.1",
  port: parseInt(process.env.CHROMA_PORT || "8000", 10),
  ssl: String(process.env.CHROMA_SSL || "false").toLowerCase() === "true",
  tenant: process.env.CHROMA_TENANT || "default",
  database: process.env.CHROMA_DATABASE || "default",
};
const geminiApiKey = process.env.GEMINI_API_KEY;
const embeddingModel = process.env.GEMINI_EMBEDDING_MODEL || "textembedding-gecko-001";
const chromaCollectionName = process.env.CHROMA_COLLECTION_NAME || "innovatoros_problem_discovery";

const chromaClient = new ChromaClient(chromaConfig);

async function loadDatasetFiles() {
  const files = await fs.readdir(datasetsDir);
  const docs = [];
  for (const filename of files.filter((name) => name.endsWith(".json"))) {
    const raw = await fs.readFile(path.join(datasetsDir, filename), "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      docs.push(...parsed.filter((item) => item?.id && item?.text && item?.metadata));
    }
  }
  return docs;
}

async function embedTexts(inputs) {
  if (!geminiApiKey || inputs.length === 0) {
    return [];
  }

  const response = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${geminiApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: embeddingModel,
      input: inputs,
    }),
  });

  const result = await response.json();
  if (!response.ok) {
    throw new Error(`Embedding API error: ${JSON.stringify(result)}`);
  }

  return result.data?.map((item) => item.embedding) || [];
}

async function main() {
  if (!geminiApiKey) {
    console.error("GEMINI_API_KEY is required to generate embeddings for ingestion.");
    process.exit(1);
  }

  const docs = await loadDatasetFiles();
  if (!docs.length) {
    console.error("No dataset files were found in the datasets directory.");
    process.exit(1);
  }

  const collection = await chromaClient.getOrCreateCollection({ name: chromaCollectionName });
  const ids = docs.map((doc) => doc.id);
  const embeddings = await embedTexts(docs.map((doc) => doc.text));

  if (embeddings.length !== docs.length) {
    throw new Error("Embedding count does not match document count.");
  }

  await collection.upsert({
    ids,
    embeddings,
    metadatas: docs.map((doc) => doc.metadata),
    documents: docs.map((doc) => doc.text),
  });

  console.log(`Ingested ${docs.length} documents into ChromaDB collection '${chromaCollectionName}'.`);
}

main().catch((error) => {
  console.error("Ingestion failed:", error?.message || error);
  process.exit(1);
});