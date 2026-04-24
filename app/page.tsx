"use client";

import { useState, useRef } from "react";

type DocResult = { filename: string; docType: string; extraction: string };

const TYPE_COLORS: Record<string, string> = {
  deed: "bg-blue-100 text-blue-800",
  appraisal: "bg-purple-100 text-purple-800",
  inspection: "bg-orange-100 text-orange-800",
  lease: "bg-green-100 text-green-800",
  unknown: "bg-gray-100 text-gray-700",
};

export default function Home() {
  const [files, setFiles] = useState<File[]>([]);
  const [results, setResults] = useState<DocResult[]>([]);
  const [processing, setProcessing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleProcess() {
    if (!files.length) return;
    setProcessing(true);
    setResults([]);

    const allResults: DocResult[] = [];
    for (const file of files) {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/process", { method: "POST", body: form });
      const data = await res.json();
      allResults.push({ filename: file.name, ...data });
      setResults([...allResults]);
    }
    setProcessing(false);
  }

  return (
    <main className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-1">🏠 Real Estate Doc Processor</h1>
      <p className="text-gray-500 mb-6">
        Upload deeds, appraisals, inspection reports, or lease agreements. Extraction runs entirely on your machine.
      </p>

      <div className="bg-white rounded-xl border-2 border-dashed border-gray-300 p-6 mb-6 text-center">
        <input
          ref={inputRef}
          type="file"
          accept=".pdf"
          multiple
          className="hidden"
          onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
        />
        <button
          onClick={() => inputRef.current?.click()}
          className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-indigo-700 mb-3"
        >
          Select Documents
        </button>
        {files.length > 0 && (
          <div>
            <p className="text-sm text-gray-600 mb-3">{files.length} file(s) selected</p>
            <button
              onClick={handleProcess}
              disabled={processing}
              className="bg-green-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50"
            >
              {processing ? "Extracting..." : "Extract Data"}
            </button>
          </div>
        )}
      </div>

      {results.map((r, i) => (
        <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 mb-4">
          <div className="flex items-center gap-3 mb-3">
            <span className="font-semibold text-gray-800">📄 {r.filename}</span>
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${TYPE_COLORS[r.docType] ?? TYPE_COLORS.unknown}`}>
              {r.docType.toUpperCase()}
            </span>
          </div>
          <div className="text-sm text-gray-700 whitespace-pre-wrap bg-gray-50 rounded-lg p-4">{r.extraction}</div>
        </div>
      ))}
    </main>
  );
}
