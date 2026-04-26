"use client";

import { useCallback, useRef, useState } from "react";
import { uploadFile } from "@/services/api";
import { UploadResponse } from "@/types/compression";

interface Props {
  onUploadComplete: (data: UploadResponse, sourceText: string) => void;
}

export default function UploadPanel({ onUploadComplete }: Props) {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [remark, setRemark] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const processFile = async (file: File) => {
    setLoading(true);
    setProgress(5);
    setError(null);
    setRemark(null);
    setFileName(file.name);

    const progressTimer = setInterval(() => {
      setProgress((c) => (c >= 90 ? c : c + 6));
    }, 350);

    try {
      const sourceText = await file.text();
      const result = await uploadFile(file);
      setProgress(100);
      setRemark(
        result.processing_remark || `Processed in ${result.processing_time_ms ?? 0}ms`
      );
      onUploadComplete(result, sourceText);
    } catch (err) {
      setError(
        err instanceof Error
          ? `File could not be processed: ${err.message}`
          : "File could not be processed. Please try again."
      );
      setProgress(0);
    } finally {
      clearInterval(progressTimer);
      setLoading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await processFile(file);
  };

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files?.[0];
      if (file) await processFile(file);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  return (
    <div className="glass-card p-6 animate-fade-in-up delay-1">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Upload File</h2>
          <p className="ui-meta mt-1 text-xs">
            Supports .txt and .csv files
          </p>
        </div>
        {fileName && !loading && !error && (
          <span className="badge badge-emerald">{fileName}</span>
        )}
      </div>

      <div
        className={`drop-zone flex flex-col items-center justify-center p-8 text-center ${
          dragOver ? "dragover" : ""
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10">
          <svg
            className="h-6 w-6 text-indigo-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5"
            />
          </svg>
        </div>
        <p className="text-sm font-medium text-slate-300">
          {dragOver
            ? "Drop your file here"
            : "Drag & drop or click to upload"}
        </p>
        <p className="ui-meta mt-1 text-xs">
          Text or CSV files up to 5MB
        </p>
        <input
          ref={inputRef}
          type="file"
          accept=".txt,.csv,text/plain,text/csv"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {/* Progress */}
      {loading && (
        <div className="mt-4 animate-fade-in">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="ui-helper">Analyzing file...</span>
            <span className="font-mono text-indigo-400">{progress}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mt-4 rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300 animate-slide-down">
          {error}
        </div>
      )}

      {/* Success remark */}
      {remark && !error && !loading && (
        <div className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/8 px-4 py-3 text-sm text-emerald-300 animate-slide-down">
          ✓ {remark}
        </div>
      )}
    </div>
  );
}