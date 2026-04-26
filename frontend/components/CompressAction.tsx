"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { compressText, decompressPayload } from "@/services/api";
import {
  AlgorithmCatalogItem,
  CompressionArtifact,
  UploadResponse,
  CompressionResult,
  DecompressionResult,
} from "@/types/compression";

interface Props {
  data: UploadResponse;
  algorithms: AlgorithmCatalogItem[];
  sourceText: string;
}

export default function CompressAction({ data, algorithms, sourceText }: Props) {
  const [result, setResult] = useState<CompressionResult | null>(null);
  const [decompressionResult, setDecompressionResult] =
    useState<DecompressionResult | null>(null);
  const [selectedAlgorithm, setSelectedAlgorithm] = useState(
    data.recommended_algorithm
  );
  const [loading, setLoading] = useState(false);
  const [decompressing, setDecompressing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [decompressError, setDecompressError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setSelectedAlgorithm(data.recommended_algorithm);
  }, [data.recommended_algorithm]);

  const supportedAlgorithms = useMemo(() => {
    if (algorithms.length > 0) return algorithms;
    return [{ name: data.recommended_algorithm, note: "Recommended by AI model" }];
  }, [algorithms, data.recommended_algorithm]);

  const handleCompress = async () => {
    try {
      setLoading(true);
      setError(null);
      setDecompressionResult(null);
      const response = await compressText(
        sourceText || data.content_preview,
        selectedAlgorithm
      );
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Compression failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!result?.compressed_artifact) return;

    const blob = new Blob(
      [JSON.stringify(result.compressed_artifact, null, 2)],
      { type: "application/json" }
    );
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${selectedAlgorithm}_compressed.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  };

  const handleDecompressArtifact = async (artifact: CompressionArtifact) => {
    try {
      setDecompressing(true);
      setDecompressError(null);
      const response = await decompressPayload({
        algorithm: artifact.algorithm,
        compressed_payload: artifact.compressed_payload,
        metadata: artifact.metadata,
      });
      setDecompressionResult(response);
    } catch (err) {
      setDecompressError(
        err instanceof Error ? err.message : "Decompression failed"
      );
    } finally {
      setDecompressing(false);
    }
  };

  const handleFileSelection = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setDecompressError(null);
      const content = await file.text();
      const parsed = JSON.parse(content) as CompressionArtifact;
      await handleDecompressArtifact(parsed);
    } catch (err) {
      setDecompressError(
        err instanceof Error ? err.message : "Could not read compressed file"
      );
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="glass-card p-6 h-full">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Compression Action
          </h2>
          <p className="ui-meta mt-1 text-xs">
            Compress, download, or restore a saved artifact
          </p>
        </div>
        <span className="badge badge-emerald">AI assisted</span>
      </div>

      {/* Algorithm selector */}
      <label className="ui-label mb-2 block">
        Algorithm
      </label>
      <select
        value={selectedAlgorithm}
        onChange={(e) => setSelectedAlgorithm(e.target.value)}
        className="surface-input mb-4 px-4 py-2.5 text-sm"
      >
        {supportedAlgorithms.map((algo) => (
          <option
            key={algo.name}
            value={algo.name}
            className="bg-[#141726] text-slate-100"
          >
            {algo.name.toUpperCase()} — {algo.note}
          </option>
        ))}
      </select>

      {/* Action buttons */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={handleCompress}
          disabled={loading}
          className="btn-primary"
        >
          {loading ? (
            <>
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
              Compressing…
            </>
          ) : (
            `Compress Using ${selectedAlgorithm.toUpperCase()}`
          )}
        </button>

        <button
          onClick={handleDownload}
          disabled={!result}
          className="btn-secondary"
        >
          ↓ Download
        </button>

        <button
          onClick={() => fileInputRef.current?.click()}
          className="btn-secondary"
          style={{ borderStyle: "dashed" }}
        >
          ↑ Decompress File
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleFileSelection}
          className="hidden"
        />
      </div>

      {/* Errors */}
      {error && (
        <div className="mt-4 rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300 animate-slide-down">
          {error}
        </div>
      )}
      {decompressError && (
        <div className="mt-3 rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300 animate-slide-down">
          {decompressError}
        </div>
      )}

      {/* Compression result */}
      {result && (
        <div className="mt-5 space-y-4 animate-fade-in-up">
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: "Original Size", value: `${result.metrics.original_size} B` },
              { label: "Compressed Size", value: `${result.metrics.compressed_size} B` },
              { label: "Ratio", value: String(result.metrics.compression_ratio) },
            ].map((m) => (
              <div key={m.label} className="metric-tile">
                <div className="ui-label">
                  {m.label}
                </div>
                <div className="mt-1 text-lg font-bold text-white">{m.value}</div>
              </div>
            ))}
          </div>

          <div className="metric-tile">
            <div className="ui-label mb-2">
              Output Preview
            </div>
            <div className="break-all rounded-lg border border-white/10 bg-(--bg-code) p-3 font-mono text-xs leading-5 text-indigo-200">
              {String(result.compressed_output).slice(0, 280)}
            </div>
          </div>

          {/* Inline decompress of current result */}
          {result.compressed_artifact && !decompressionResult && (
            <button
              onClick={() => handleDecompressArtifact(result.compressed_artifact)}
              disabled={decompressing}
              className="btn-secondary w-full justify-center"
            >
              {decompressing ? "Decompressing…" : "Decompress This Result"}
            </button>
          )}

          {decompressionResult && (
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 animate-slide-down">
              <div className="mb-2 text-[0.65rem] font-semibold uppercase tracking-widest text-emerald-400">
                Decompressed Preview
              </div>
              <div className="whitespace-pre-wrap font-mono text-xs leading-5 text-emerald-200">
                {decompressionResult.preview}
              </div>
              <div className="mt-3 text-xs text-emerald-400/70">
                Restored size: {decompressionResult.size_bytes} bytes
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}