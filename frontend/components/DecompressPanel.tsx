"use client";

import { useState } from "react";
import { decompressPayload } from "@/services/api";
import { AlgorithmCatalogItem, DecompressionResult } from "@/types/compression";

interface Props {
  algorithms: AlgorithmCatalogItem[];
}

interface ArtifactInput {
  algorithm: string;
  compressed_payload: unknown;
  metadata?: Record<string, unknown>;
}

export default function DecompressPanel({ algorithms }: Props) {
  const [artifact, setArtifact] = useState<ArtifactInput | null>(null);
  const [result, setResult] = useState<DecompressionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCompressedFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      setError(null);
      const text = await file.text();
      const parsed = JSON.parse(text) as ArtifactInput;

      if (!parsed.algorithm || parsed.compressed_payload === undefined) {
        throw new Error("Invalid artifact file format.");
      }

      setArtifact(parsed);
      setResult(null);
    } catch {
      setError("Could not read compressed artifact. Upload a valid JSON artifact file.");
    }
  };

  const handleDecompress = async () => {
    if (!artifact) {
      setError("Upload a compressed artifact first.");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await decompressPayload({
        algorithm: artifact.algorithm,
        compressed_payload: artifact.compressed_payload,
        metadata: artifact.metadata ?? {},
      });
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Decompression failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadDecompressed = () => {
    if (!result) {
      return;
    }

    const blob = new Blob([result.decompressed_text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `decompressed_${result.algorithm}.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  return (
    <section className="glass-card p-6">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold text-white">Adaptive Decompression</h2>
        <span className="badge badge-indigo">
          {algorithms.length} supported algorithms
        </span>
      </div>

      <p className="ui-helper mb-4 text-sm leading-relaxed">
        Upload a compressed artifact JSON downloaded from Compression Action to recover the original text.
      </p>

      <input
        type="file"
        accept="application/json"
        onChange={handleCompressedFileUpload}
        className="surface-input block p-3 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-linear-to-r file:from-indigo-600 file:to-violet-600 file:px-4 file:py-2 file:font-semibold file:text-white hover:file:opacity-90"
      />

      {artifact && (
        <div className="mt-4 rounded-xl border border-indigo-500/20 bg-indigo-500/10 p-3 text-sm text-indigo-200">
          Loaded artifact for <strong>{artifact.algorithm.toUpperCase()}</strong>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          onClick={handleDecompress}
          disabled={loading}
          className="btn-primary"
        >
          {loading ? "Decompressing..." : "Decompress Artifact"}
        </button>

        {result && (
          <button
            onClick={handleDownloadDecompressed}
            className="btn-secondary"
          >
            Download Decompressed File
          </button>
        )}
      </div>

      {error && <p className="mt-3 text-sm text-rose-300">{error}</p>}

      {result && (
        <div className="mt-5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4">
          <div className="mb-2 text-sm font-medium text-emerald-300">Recovered Text Preview</div>
          <p className="break-all text-sm text-emerald-200">{result.preview}</p>
          <p className="mt-2 text-xs text-emerald-300/85">Size: {result.size_bytes} bytes</p>
        </div>
      )}
    </section>
  );
}
