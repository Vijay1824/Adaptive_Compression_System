import { UploadResponse } from "@/types/compression";

interface Props {
  data: UploadResponse;
}

const ALGO_COLORS: Record<string, string> = {
  rle: "from-amber-500 to-orange-500",
  huffman: "from-indigo-500 to-violet-500",
  lzw: "from-cyan-500 to-blue-500",
  lz78: "from-emerald-500 to-teal-500",
  shannon_fano: "from-pink-500 to-rose-500",
};

export default function MetricsCard({ data }: Props) {
  const rankedAlgorithms = Object.entries(data.compression_metrics).sort(
    ([, left], [, right]) => left.compression_ratio - right.compression_ratio
  );

  const best = rankedAlgorithms[0];
  const bestRatio = best?.[1].compression_ratio ?? 1;

  return (
    <div className="glass-card p-6 h-full">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Compression Metrics
          </h2>
          <p className="ui-meta mt-1 text-xs">
            Benchmark results across all algorithms
          </p>
        </div>
        {best && (
          <span className="badge badge-emerald">
            Best: {best[0].toUpperCase()}
          </span>
        )}
      </div>

      <div className="space-y-3">
        {rankedAlgorithms.map(([algorithm, metrics], i) => {
          const isBest = i === 0;
          const pct = Math.min(
            100,
            Math.max(4, (bestRatio / Math.max(metrics.compression_ratio, 0.0001)) * 100)
          );
          const spaceSaving = metrics.space_saving !== undefined
            ? metrics.space_saving
            : 1 - metrics.compression_ratio;
          const savingPct = Math.round(spaceSaving * 100);
          const colorClass = ALGO_COLORS[algorithm] || "from-slate-400 to-slate-500";

          return (
            <div
              key={algorithm}
              className={`metric-tile animate-fade-in-up delay-${Math.min(i + 1, 8)} ${
                isBest ? "ring-1 ring-emerald-500/30" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`h-2 w-2 rounded-full bg-linear-to-r ${colorClass}`}
                  />
                  <div>
                    <span className="text-sm font-semibold text-white">
                      {algorithm.toUpperCase()}
                    </span>
                    {isBest && (
                      <span className="ml-2 text-[0.6rem] font-semibold text-emerald-400">
                        WINNER
                      </span>
                    )}
                  </div>
                </div>

                <div className="ui-meta flex items-center gap-4 text-xs">
                  <span>{metrics.original_size}B → {metrics.compressed_size}B</span>
                  <span
                    className={`font-semibold ${
                      savingPct > 50
                        ? "text-emerald-400"
                        : savingPct > 20
                        ? "text-indigo-400"
                        : "text-slate-300"
                    }`}
                  >
                    {savingPct > 0 ? `${savingPct}% saved` : `${Math.abs(savingPct)}% larger`}
                  </span>
                </div>
              </div>

              <div className="mt-2 flex items-center gap-3">
                <div className="flex-1 h-1.5 rounded-full bg-white/6">
                  <div
                    className={`h-1.5 rounded-full bg-linear-to-r ${colorClass} animate-bar-grow`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="min-w-14 text-right font-mono text-xs text-slate-300">
                  {metrics.compression_ratio}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}