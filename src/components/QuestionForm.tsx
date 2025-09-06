"use client";
import { useState } from "react";

export default function QuestionForm({
  disabled,
  onAsk,
}: {
  disabled?: boolean;
  onAsk: (q: string) => void;
}) {
  const [q, setQ] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!q.trim()) return;
    onAsk(q);
    setQ("");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <label className="block font-medium text-gray-700">Ask a Question</label>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className="w-full rounded-md border-gray-300 text-black shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
        placeholder="e.g., What is the summary?"
        disabled={disabled}
      />
      <button
        type="submit"
        disabled={disabled}
        className="w-full px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50"
      >
        Ask
      </button>
    </form>
  );
}
