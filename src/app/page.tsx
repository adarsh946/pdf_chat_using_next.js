"use client";

import { useState } from "react";
import FileUploader from "@/components/FileUploader";
import QuestionForm from "@/components/QuestionForm";
import ChatWindow from "@/components/ChatWindow";

export default function HomePage() {
  const [docId, setDocId] = useState<string | null>(null);
  const [history, setHistory] = useState<
    { q: string; a: string; ctx: any[] }[]
  >([]);
  const [loading, setLoading] = useState(false);

  async function handleAsk(question: string) {
    if (!docId) {
      alert("Please upload a PDF first.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, docId }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setHistory((prev) => [
        ...prev,
        { q: question, a: data.answer, ctx: data.context },
      ]);
    } catch (err: any) {
      setHistory((prev) => [
        ...prev,
        { q: question, a: `Error: ${err.message}`, ctx: [] },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="p-4 bg-indigo-600 text-white font-semibold text-lg shadow">
        📄 PDF Q&A
      </header>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left sidebar */}
        <aside className="w-1/3 bg-white border-r p-6 space-y-6 overflow-y-auto">
          <FileUploader setDocId={setDocId} />
          <QuestionForm disabled={!docId || loading} onAsk={handleAsk} />
        </aside>

        {/* Main chat area */}
        <section className="flex-1 bg-gray-100 p-6 overflow-y-auto">
          <ChatWindow history={history} loading={loading} />
        </section>
      </div>
    </main>
  );
}
