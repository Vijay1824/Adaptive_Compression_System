import { UploadResponse } from "@/types/compression";

interface Props {
  data: UploadResponse;
}

export default function RecommendationCard({ data }: Props) {
  const confidencePct = Math.round(data.confidence * 100);
  const matches = data.prediction_matches_benchmark;

  // SVG ring parameters
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (data.confidence * circumference);

  return (
    <div className="glass-card p-6 h-full">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Compression Recommendation
          </h2>
          <p className="ui-meta mt-1 text-xs">
            Model choice versus benchmark winner
          </p>
        </div>
        <span className={`badge ${matches ? "badge-emerald" : "badge-amber"}`}>
          {matches ? "Match" : "Mismatch"}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
        {/* Algorithm comparison */}
        <div className="space-y-3">
          <div className="metric-tile">
            <div className="ui-label">
              ML Recommended
            </div>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-2xl font-bold gradient-text">
                {data.recommended_algorithm.toUpperCase()}
              </span>
            </div>
          </div>

          <div className="metric-tile">
            <div className="ui-label">
              Benchmark Winner
            </div>
            <div className="mt-1 text-2xl font-bold text-white">
              {data.benchmark_winner.toUpperCase()}
            </div>
          </div>

          <div
            className={`rounded-xl px-4 py-3 text-sm flex items-center justify-between ${
              matches
                ? "bg-emerald-500/10 border border-emerald-500/20"
                : "bg-amber-500/10 border border-amber-500/20"
            }`}
          >
            <span className="ui-helper">Prediction match</span>
            <strong className={matches ? "text-emerald-400" : "text-amber-400"}>
              {matches ? "Yes ✓" : "No ✗"}
            </strong>
          </div>
        </div>

        {/* Confidence ring */}
        <div className="flex flex-col items-center justify-center">
          <div className="relative">
            <svg width="100" height="100" className="-rotate-90">
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="6"
              />
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="url(#confidenceGradient)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                style={{
                  transition: "stroke-dashoffset 1s ease-out",
                }}
              />
              <defs>
                <linearGradient
                  id="confidenceGradient"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <stop offset="0%" stopColor="#818cf8" />
                  <stop offset="100%" stopColor="#a78bfa" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-bold text-white">
                {confidencePct}%
              </span>
            </div>
          </div>
          <span className="ui-label mt-2">
            Confidence
          </span>
        </div>
      </div>
    </div>
  );
}