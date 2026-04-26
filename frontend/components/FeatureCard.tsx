import { UploadResponse } from "@/types/compression";

interface Props {
  data: UploadResponse;
}

const FEATURE_META: Record<string, { label: string; unit: string; max: number; color: string }> = {
  entropy:            { label: "Entropy",           unit: "bits",  max: 8,    color: "from-indigo-500 to-violet-500" },
  repetition_score:   { label: "Repetition",        unit: "",      max: 1,    color: "from-amber-500 to-orange-500" },
  symbol_diversity:   { label: "Symbol Diversity",   unit: "",      max: 1,    color: "from-emerald-500 to-teal-500" },
  avg_token_length:   { label: "Avg Token Length",   unit: "chars", max: 20,   color: "from-cyan-500 to-blue-500" },
  text_length:        { label: "Text Length",         unit: "chars", max: 300000, color: "from-violet-500 to-purple-500" },
  unique_char_count:  { label: "Unique Characters",  unit: "",      max: 128,  color: "from-pink-500 to-rose-500" },
  unique_ratio:       { label: "Unique Ratio",        unit: "",      max: 1,    color: "from-sky-500 to-indigo-500" },
  whitespace_ratio:   { label: "Whitespace Ratio",    unit: "",      max: 1,    color: "from-slate-400 to-slate-500" },
  digit_ratio:        { label: "Digit Ratio",          unit: "",      max: 1,    color: "from-amber-400 to-yellow-500" },
  alpha_ratio:        { label: "Alpha Ratio",          unit: "",      max: 1,    color: "from-green-500 to-emerald-500" },
  punctuation_ratio:  { label: "Punctuation Ratio",    unit: "",      max: 1,    color: "from-rose-400 to-pink-500" },
  line_count:         { label: "Line Count",           unit: "lines", max: 1000, color: "from-teal-500 to-cyan-500" },
};

export default function FeatureCard({ data }: Props) {
  const featureKeys = Object.keys(FEATURE_META);

  return (
    <div className="glass-card p-6 h-full">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">File Features</h2>
          <p className="ui-meta mt-1 text-xs">
            12 signals used by the ML recommendation model
          </p>
        </div>
        <span className="badge badge-indigo">AI input</span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {featureKeys.map((key, i) => {
          const meta = FEATURE_META[key];
          const raw = data[key as keyof UploadResponse];
          const value = Number(raw) || 0;
          const pct = Math.min(100, (value / meta.max) * 100);
          const display =
            value >= 1000
              ? value.toLocaleString()
              : Number.isInteger(value)
              ? value.toString()
              : value.toFixed(4);

          return (
            <div
              key={key}
              className={`metric-tile animate-count-up delay-${Math.min(i + 1, 8)}`}
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="ui-label">
                  {meta.label}
                </span>
                {meta.unit && (
                  <span className="ui-meta text-[0.6rem]">
                    {meta.unit}
                  </span>
                )}
              </div>
              <div className="text-xl font-bold text-white">{display}</div>
              <div className="mt-2 h-1 w-full rounded-full bg-white/12">
                <div
                  className={`h-1 rounded-full bg-linear-to-r ${meta.color} animate-bar-grow`}
                  style={{ width: `${Math.max(3, pct)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}