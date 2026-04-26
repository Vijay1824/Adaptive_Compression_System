export interface CompressionArtifact {
  version: string;
  algorithm: string;
  compressed_payload: string | number[] | Array<[number, string]> | Array<number | string>;
  metadata: Record<string, unknown>;
}

export interface CompressionMetrics {
  original_size: number;
  compressed_size: number;
  compression_ratio: number;
  space_saving?: number;
  compression_time_ms?: number;
}

export interface AlgorithmCatalogItem {
  name: string;
  note: string;
}

export interface AlgorithmsResponse {
  algorithms: AlgorithmCatalogItem[];
  count: number;
}

export interface UploadResponse {
  filename: string;
  file_type: string;
  size_bytes: number;
  content_preview: string;

  // Core features
  entropy: number;
  repetition_score: number;
  symbol_diversity: number;
  avg_token_length: number;

  // Extended features
  text_length: number;
  unique_char_count: number;
  unique_ratio: number;
  whitespace_ratio: number;
  digit_ratio: number;
  alpha_ratio: number;
  punctuation_ratio: number;
  line_count: number;

  // ML results
  recommended_algorithm: string;
  benchmark_winner: string;
  prediction_matches_benchmark: boolean;
  confidence: number;
  compression_metrics: Record<string, CompressionMetrics>;

  // Meta
  processing_remark?: string;
  processing_time_ms?: number;
}

export interface CompressionResult {
  algorithm: string;
  compressed_output: string;
  metrics: CompressionMetrics;
  compressed_artifact: CompressionArtifact;
}

export interface DecompressionResult {
  algorithm: string;
  decompressed_text: string;
  preview: string;
  size_bytes: number;
}

export interface TrainingMetrics {
  model: string;
  train_accuracy: number;
  validation_accuracy: number;
  samples: number;
  feature_importance: Record<string, number>;
  label_distribution: Record<string, number>;
  confusion_matrix: {
    labels: string[];
    matrix: number[][];
  };
  best_params?: Record<string, unknown>;
  cross_validation?: {
    folds: number;
    scores: number[];
    mean: number;
    std: number;
  };
  analytics: {
    top_feature: string | null;
    feature_count: number;
    feature_importance_total: number;
    train_validation_gap: number;
    dataset_size: number;
    majority_label: string | null;
    minority_label: string | null;
    imbalance_ratio: number;
    confusion_accuracy: number;
    macro_precision: number;
    macro_recall: number;
    macro_f1: number;
    weighted_precision: number;
    weighted_recall: number;
    weighted_f1: number;
    per_class_metrics: Array<{
      label: string;
      precision: number;
      recall: number;
      f1: number;
      support: number;
    }>;
    cross_validation_mean: number;
    cross_validation_std: number;
    cross_validation_folds: number;
  };
}