"use client";
import { useState } from "react";

export default function FileUploader({
  setDocId,
}: {
  setDocId: (id: string) => void;
}) {
  const [status, setStatus] = useState("");

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setStatus("Uploading...");

    const fd = new FormData();
    fd.append("pdf", file);

    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();

    if (res.ok) {
      setDocId(data.docId);
      setStatus(`Uploaded ${file.name}`);
    } else {
      setStatus(`Error: ${data.error}`);
    }
  }

  return (
    <div>
      <label className="block font-medium text-gray-700 mb-2">Upload PDF</label>
      <input
        type="file"
        accept="application/pdf"
        className="block w-full text-sm text-gray-600 
        file:mr-3 file:py-2 file:px-3 
        file:rounded-md file:border-0 
        file:text-sm file:font-medium 
        file:bg-indigo-50 file:text-indigo-700 
        hover:file:bg-indigo-100"
        onChange={handleUpload}
      />
      {status && <p className="text-sm text-gray-500 mt-2">{status}</p>}
    </div>
  );
}
