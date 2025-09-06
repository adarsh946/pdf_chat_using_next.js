import { NextRequest, NextResponse } from "next/server";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";
import { QdrantClient } from "@qdrant/js-client-rest";
import path from "path";
import fs from "fs";
import { randomUUID } from "crypto";

export async function POST(req: NextRequest) {
  try {
    const formdata = await req.formData();
    const file = formdata.get("pdf") as File;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // Save file locally
    const buffer = Buffer.from(await file.arrayBuffer());
    const uploadDir = path.join(process.cwd(), "uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }

    const docId = randomUUID();
    const filePath = path.join(uploadDir, `${docId}-${file.name}`);
    fs.writeFileSync(filePath, buffer);

    // Load PDF & split
    const loader = new PDFLoader(filePath);
    const rawDocs = await loader.load();

    const textSplitter = new RecursiveCharacterTextSplitter({
      chunkSize: 500,
      chunkOverlap: 50,
    });

    const docs = await textSplitter.splitDocuments(rawDocs);

    const metadataDocs = docs.map((doc, i) => ({
      ...doc,
      metadata: {
        ...doc.metadata,
        docId,
        filename: file.name,
        chunkIdx: i,
        created_at: new Date().toISOString(),
      },
    }));

    // Setup embeddings
    const embeddings = new OpenAIEmbeddings({
      model: "text-embedding-3-small",
      apiKey: process.env.OPENAI_API_KEY,
    });

    // Ensure collection exists with correct schema
    const qdrantClient = new QdrantClient({
      url: process.env.QDRANT_URL || "http://localhost:6333",
    });

    const vectors = await embeddings.embedDocuments(
      metadataDocs.map((d) => d.pageContent)
    );
    console.log(
      "Embedding length:",
      vectors[0]?.length,
      "Total:",
      vectors.length
    );

    // Store documents
    const vectorStore = await QdrantVectorStore.fromExistingCollection(
      embeddings,
      {
        url: process.env.QDRANT_URL || "http://localhost:6333",
        collectionName: "pdf-chat",
      }
    );

    await vectorStore.addDocuments(metadataDocs);

    console.log(
      `✅ Uploaded PDF with docId: ${docId}, chunks: ${metadataDocs.length}`
    );

    return NextResponse.json({
      success: true,
      docId,
      chunks: metadataDocs.length,
      message: "PDF uploaded, chunked, and stored successfully!",
    });
  } catch (err: any) {
    console.error("❌ Error uploading PDF:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
