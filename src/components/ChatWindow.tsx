"use client";

export default function ChatWindow({
  history,
  loading,
}: {
  history: { q: string; a: string; ctx: any[] }[];
  loading: boolean;
}) {
  return (
    <div className="space-y-6">
      {history.map((item, i) => (
        <div key={i} className="space-y-2">
          <div className="p-3 rounded bg-indigo-50 text-indigo-900">
            <strong>Q:</strong> {item.q}
          </div>
          <div className="p-3 rounded text-gray-900 bg-white shadow">
            <strong>A:</strong> {item.a}
          </div>
          {item.ctx?.length > 0 && (
            <div className="p-2 text-sm bg-gray-50 border rounded">
              <strong>Context:</strong>
              <ul className="list-disc ml-5 mt-1 space-y-1">
                {item.ctx.map((doc, j) => (
                  <li key={j} className="text-gray-900">
                    {doc.pageContent.slice(0, 200)}...
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ))}
      {loading && <p className="text-gray-500 italic">⏳ Thinking...</p>}
      {history.length === 0 && !loading && (
        <p className="text-gray-900 italic">No questions asked yet.</p>
      )}
    </div>
  );
}
