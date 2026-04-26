import {
  AlgorithmsResponse,
  CompressionResult,
  DecompressionResult,
  TrainingMetrics,
  UploadResponse,
} from "@/types/compression";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

function detailToMessage(detail: unknown): string {
  if (typeof detail === "string") {
    return detail;
  }

  if (Array.isArray(detail)) {
    return detail
      .map((item) => detailToMessage(item))
      .filter(Boolean)
      .join(" | ");
  }

  if (detail && typeof detail === "object") {
    const record = detail as Record<string, unknown>;
    if (record.msg && typeof record.msg === "string") {
      return record.msg;
    }
    return Object.values(record)
      .map((value) => detailToMessage(value))
      .filter(Boolean)
      .join(" | ");
  }

  return "";
}

async function parseError(response: Response, fallback: string) {
  try {
    const data = await response.json();
    if (data?.detail !== undefined) {
      const parsed = detailToMessage(data.detail);
      if (parsed) {
        return parsed;
      }
    }
  } catch {
    // Intentionally ignore JSON parse failures for non-JSON error responses.
  }
  return fallback;
}

export async function uploadFile(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 300000);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/upload`, {
      method: "POST",
      body: formData,
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("File processing timed out. Please try a smaller file or split logs into chunks.");
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    const message = await parseError(response, `Upload failed: ${response.status}`);
    throw new Error(message);
  }

  return response.json();
}

export async function compressText(
  text: string,
  algorithm: string
): Promise<CompressionResult> {
  const response = await fetch(`${API_BASE_URL}/compress`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text,
      algorithm,
    }),
  });

  if (!response.ok) {
    const message = await parseError(response, `Compression failed: ${response.status}`);
    throw new Error(message);
  }

  return response.json();
}

export async function fetchAlgorithms(): Promise<AlgorithmsResponse> {
  const response = await fetch(`${API_BASE_URL}/algorithms`);

  if (!response.ok) {
    const message = await parseError(response, "Failed to fetch algorithms");
    throw new Error(message);
  }

  return response.json();
}

export async function fetchTrainingMetrics(): Promise<TrainingMetrics> {
  const response = await fetch(`${API_BASE_URL}/training/metrics`);

  if (!response.ok) {
    const message = await parseError(response, "Failed to fetch training metrics");
    throw new Error(message);
  }

  return response.json();
}

export async function retrainModel() {
  const response = await fetch(`${API_BASE_URL}/training/retrain`, {
    method: "POST",
  });

  if (!response.ok) {
    const message = await parseError(response, "Retraining failed");
    throw new Error(message);
  }

  return response.json();
}

export async function decompressPayload(payload: {
  algorithm: string;
  compressed_payload: unknown;
  metadata?: Record<string, unknown>;
}): Promise<DecompressionResult> {
  const response = await fetch(`${API_BASE_URL}/decompress`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const message = await parseError(response, "Decompression failed");
    throw new Error(message);
  }

  return response.json();
}