import { NextRequest, NextResponse } from "next/server";
import { QdrantVectorStore } from "@langchain/qdrant";
import { OpenAIEmbeddings } from "@langchain/openai";
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const { question, docId } = await req.json();

    if (!question || !docId) {
      return NextResponse.json(
        { error: "docId or question is missing!!" },
        { status: 400 }
      );
    }

    // Setup embeddings
    const embeddings = new OpenAIEmbeddings({
      model: "text-embedding-3-small",
      apiKey: process.env.OPENAI_API_KEY,
    });

    // Connect to existing Qdrant collection
    const vectorStore = await QdrantVectorStore.fromExistingCollection(
      embeddings,
      {
        url: process.env.QDRANT_URL || "http://localhost:6333",
        collectionName: "pdf-chat",
      }
    );

    // Retrieve docs (but don't send them to frontend)
    const retriever = vectorStore.asRetriever({
      k: 6,
    });

    const docs = await retriever.invoke(question);

    // If nothing retrieved, return graceful fallback
    if (!docs.length) {
      return NextResponse.json({
        answer: "No relevant context found in the uploaded PDF.",
      });
    }

    // Build context internally
    const context = docs.map((d) => d.pageContent).join("\n\n");

    // Call OpenAI with context, but don't expose it
    const chatResponse = await client.chat.completions.create({
      model: "gpt-4o-mini", // or "gpt-4.1"
      messages: [
        {
          role: "system",
          content: `You are a helpful AI assistant.
          Use the provided PDF context to answer the user's question accurately.
          If the answer is unclear, say so instead of hallucinating.`,
        },
        {
          role: "user",
          content: `Question: ${question}\n\nContext:\n${context}`,
        },
      ],
    });

    return NextResponse.json({
      answer: chatResponse.choices[0].message?.content || "No answer found.",
    });
  } catch (err: any) {
    console.error("Error in chat:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
