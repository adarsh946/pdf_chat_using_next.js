# PDF Chat Application

A Next.js app that lets users upload PDFs and chat with their content using AI.

---

## Features

- Upload PDF files.
- Split PDFs into chunks and create embeddings with OpenAI.
- Store embeddings in Qdrant vector DB.
- Ask questions; AI responds using PDF content.

---

## Tech Stack

- **Frontend:** Next.js, React
- **Backend:** Next.js API routes
- **AI:** OpenAI embeddings (`text-embedding-3-small`) & `gpt-4o-mini`
- **Vector DB:** Qdrant (Docker)
- Document Handling: LangChain

---

## Setup

1. **Clone repo**

```bash
git clone <repo-url>
cd <repo-folder>
```

2. **Install dependencies**

```bash
npm install

```

3. **Create `.env`**

```env
OPENAI_API_KEY=your_openai_api_key
QDRANT_URL=http://localhost:6333
```

4. **Run Qdrant (Docker)**

```bash
docker run -p 6333:6333 qdrant/qdrant:v1.15.1
```

5. **Start Next.js app**

```bash
npm run dev

```

Open [http://localhost:3000](http://localhost:3000)

---
