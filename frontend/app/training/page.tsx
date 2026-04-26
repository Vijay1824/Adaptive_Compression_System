"use client";

import { useEffect, useState } from "react";
import { fetchTrainingMetrics, retrainModel } from "@/services/api";
import { TrainingMetrics } from "@/types/compression";

function fmt(value: number) {
  return Number.isInteger(value) ? value.toString() : value.toFixed(4);
}

function cmCellClass(value: number, maxVal: number) {
  if (value === 0) return "cm-cell cm-cell-0";
  const ratio = value / Math.max(maxVal, 1);
  if (ratio >= 0.8) return "cm-cell cm-cell-max";
  if (ratio >= 0.5) return "cm-cell cm-cell-high";
  if (ratio >= 0.25) return "cm-cell cm-cell-mid";
  return "cm-cell cm-cell-low";
}

export default function TrainingPage() {
  const [metrics, setMetrics] = useState<TrainingMetrics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMetrics = async () => {
    try {
      setError(null);
      const data = await fetchTrainingMetrics();
      setMetrics(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load metrics");
    }
  };

  useEffect(() => {
    loadMetrics();
  }, []);

  const handleRetrain = async () => {
    try {
      setLoading(true);
      setError(null);
      await retrainModel();
      await loadMetrics();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Retraining failed");
    } finally {
      setLoading(false);
    }
  };

  const cmMax = metrics
    ? Math.max(
        ...metrics.confusion_matrix.matrix.flatMap((r) => r),
        1
      )
    : 1;

  return (
    <main className="relative min-h-screen px-6 py-10">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* ── Hero ── */}
        <section className="glass-card overflow-hidden px-8 py-10 animate-fade-in-up">
          <div className="pointer-events-none absolute -top-20 -left-20 h-60 w-60 rounded-full bg-violet-500/10 blur-3xl" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="badge badge-indigo mb-5">
                AI / ML Training Lab
              </div>
              <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl">
                Model performance, feature impact, and{" "}
                <span className="gradient-text">class balance</span> at a
                glance.
              </h1>
              <p className="ui-helper mt-4 max-w-3xl text-sm leading-relaxed md:text-base">
                This page surfaces the model quality story behind the
                recommendation engine, including cross-validation scores,
                feature importance, and per-class prediction quality.
              </p>
            </div>

            <button
              onClick={handleRetrain}
              disabled={loading}
              className="btn-primary shrink-0"
            >
              {loading ? (
                <>
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Training…
                </>
              ) : (
                "Retrain Model"
              )}
            </button>
          </div>
        </section>

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300 animate-slide-down">
            {error}
          </div>
        )}

        {metrics && (
          <div className="space-y-6">

            {/* ── KPI Row ── */}
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  label: "Validation Accuracy",
                  value: fmt(metrics.validation_accuracy),
                  sub: `Train: ${fmt(metrics.train_accuracy)} | Gap: ${fmt(metrics.analytics.train_validation_gap)}`,
                },
                {
                  label: "Macro F1",
                  value: fmt(metrics.analytics.macro_f1),
                  sub: `P ${fmt(metrics.analytics.macro_precision)} | R ${fmt(metrics.analytics.macro_recall)}`,
                },
                {
                  label: "Top Feature",
                  value: metrics.analytics.top_feature ?? "N/A",
                  sub: `${metrics.analytics.feature_count} features tracked`,
                  small: true,
                },
                {
                  label: "Cross-Val Mean",
                  value: fmt(metrics.analytics.cross_validation_mean || 0),
                  sub: `±${fmt(metrics.analytics.cross_validation_std || 0)} over ${metrics.analytics.cross_validation_folds || 0} folds`,
                },
              ].map((kpi, i) => (
                <div
                  key={kpi.label}
                  className={`glass-card p-5 animate-fade-in-up delay-${i + 1}`}
                >
                  <div className="ui-label">
                    {kpi.label}
                  </div>
                  <div
                    className={`mt-3 font-bold text-white ${
                      kpi.small ? "text-xl" : "text-3xl"
                    }`}
                  >
                    {kpi.value}
                  </div>
                  <div className="ui-meta mt-2 text-xs">{kpi.sub}</div>
                </div>
              ))}
            </div>

            {/* ── Content Grid ── */}
            <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
              {/* Left: Model overview + per-class */}
              <div className="glass-card p-6 animate-fade-in-up delay-3">
                <h2 className="text-lg font-semibold text-white">
                  Model Overview
                </h2>

                <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    { label: "Model", value: String(metrics.model || "RandomForest").split(" ")[0] },
                    { label: "Samples", value: String(metrics.samples) },
                    { label: "Confusion Acc", value: fmt(metrics.analytics.confusion_accuracy) },
                    { label: "Importance Σ", value: fmt(metrics.analytics.feature_importance_total) },
                  ].map((item) => (
                    <div key={item.label} className="metric-tile">
                      <div className="ui-label">
                        {item.label}
                      </div>
                      <div className="mt-2 text-base font-bold text-white">
                        {item.value}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Per-class metrics */}
                <div className="mt-6">
                  <div className="ui-helper mb-3 text-sm font-medium">
                    Per-class metrics
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    {metrics.analytics.per_class_metrics.map((item) => (
                      <div
                        key={item.label}
                        className="rounded-xl border border-white/12 bg-white/6 p-4"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-white">
                            {item.label.toUpperCase()}
                          </span>
                          <span className="ui-meta text-xs">
                            Support {item.support}
                          </span>
                        </div>
                        <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                          <div>
                            <span className="ui-meta">P </span>
                            <span className="font-semibold text-indigo-400">
                              {fmt(item.precision)}
                            </span>
                          </div>
                          <div>
                            <span className="ui-meta">R </span>
                            <span className="font-semibold text-violet-400">
                              {fmt(item.recall)}
                            </span>
                          </div>
                          <div>
                            <span className="ui-meta">F1 </span>
                            <span className="font-semibold text-emerald-400">
                              {fmt(item.f1)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right: Distribution + Feature importance */}
              <div className="space-y-6">
                {/* Dataset distribution */}
                <div className="glass-card p-6 animate-fade-in-up delay-4">
                  <h2 className="text-lg font-semibold text-white">
                    Dataset Distribution
                  </h2>
                  <div className="mt-4 space-y-3">
                    {Object.entries(metrics.label_distribution).map(
                      ([label, count]) => {
                        const pct = Math.max(
                          4,
                          (Number(count) / Math.max(metrics.analytics.dataset_size, 1)) * 100
                        );
                        return (
                          <div key={label}>
                            <div className="mb-1 flex items-center justify-between text-sm">
                              <span className="font-medium text-slate-300">
                                {label.toUpperCase()}
                              </span>
                              <span className="ui-meta">
                                {String(count)}
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full bg-white/6">
                              <div
                                className="h-1.5 rounded-full bg-linear-to-r from-indigo-500 to-violet-500 animate-bar-grow"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      }
                    )}
                  </div>
                </div>

                {/* Feature importance */}
                <div className="glass-card p-6 animate-fade-in-up delay-5">
                  <h2 className="text-lg font-semibold text-white">
                    Feature Importance
                  </h2>
                  <div className="mt-4 space-y-3">
                    {Object.entries(metrics.feature_importance)
                      .sort(([, a], [, b]) => Number(b) - Number(a))
                      .map(([feature, value]) => {
                        const pct = Math.max(3, Number(value) * 100);
                        return (
                          <div key={feature}>
                            <div className="mb-1 flex items-center justify-between text-sm">
                              <span className="font-medium text-slate-300">
                                {feature}
                              </span>
                              <span className="ui-meta font-mono text-xs">
                                {fmt(Number(value))}
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full bg-white/6">
                              <div
                                className="h-1.5 rounded-full bg-linear-to-r from-emerald-500 to-teal-500 animate-bar-grow"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>
            </div>

            {/* ── Confusion Matrix ── */}
            <div className="glass-card p-6 animate-fade-in-up delay-6">
              <h2 className="text-lg font-semibold text-white">
                Confusion Matrix
              </h2>

              <div className="mt-4 overflow-auto rounded-xl border border-white/12">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-white/12">
                      <th className="ui-meta p-3 text-left text-xs font-semibold uppercase tracking-wider">
                        Actual ↓ / Predicted →
                      </th>
                      {metrics.confusion_matrix.labels.map((label) => (
                        <th
                          key={label}
                          className="ui-helper p-3 text-center text-xs font-semibold uppercase tracking-wider"
                        >
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {metrics.confusion_matrix.matrix.map((row, i) => (
                      <tr key={i} className="border-t border-white/8">
                        <td className="p-3 text-sm font-semibold text-slate-200">
                          {metrics.confusion_matrix.labels[i]?.toUpperCase()}
                        </td>
                        {row.map((value, j) => (
                          <td key={j} className={cmCellClass(value, cmMax)}>
                            {value}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}