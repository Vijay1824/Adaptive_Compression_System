"use client";

import { useEffect, useState } from "react";
import UploadPanel from "@/components/UploadPanel";
import FeatureCard from "@/components/FeatureCard";
import RecommendationCard from "@/components/RecommendationCard";
import MetricsCard from "@/components/MetricsCard";
import CompressAction from "@/components/CompressAction";
import { fetchAlgorithms } from "@/services/api";
import { AlgorithmCatalogItem, UploadResponse } from "@/types/compression";

export default function Home() {
  const [data, setData] = useState<UploadResponse | null>(null);
  const [sourceText, setSourceText] = useState<string>("");
  const [algorithms, setAlgorithms] = useState<AlgorithmCatalogItem[]>([]);

  useEffect(() => {
    fetchAlgorithms()
      .then((res) => setAlgorithms(res.algorithms))
      .catch(() => setAlgorithms([]));
  }, []);

  return (
    <main className="relative min-h-screen px-6 py-10">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* ── Hero Section ── */}
        <section className="glass-card overflow-hidden px-8 py-10 animate-fade-in-up">
          {/* Decorative gradient blob */}
          <div className="pointer-events-none absolute -top-20 -right-20 h-60 w-60 rounded-full bg-indigo-500/10 blur-3xl" />

          <div className="relative grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-end">
            <div>
              <div className="badge badge-indigo mb-5">
                Adaptive Compression / Decompression Lab
              </div>

              <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
                <span className="gradient-text">AI-guided</span>{" "}
                <span className="text-white">compression for fast experiments and clean recovery.</span>
              </h1>

              <p className="ui-helper mt-5 max-w-2xl text-sm leading-relaxed md:text-base">
                Upload text or text-like files, compare algorithm behavior,
                download the compressed artifact, and restore it back through
                the decompression pipeline.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              {[
                { label: "Algorithms", value: String(algorithms.length || 5) },
                { label: "ML Confidence", value: "Live" },
                { label: "Decompression", value: "Enabled" },
              ].map((stat, i) => (
                <div
                  key={stat.label}
                  className={`metric-tile animate-fade-in-up delay-${i + 2}`}
                >
                  <div className="ui-label">
                    {stat.label}
                  </div>
                  <div className="mt-2 text-2xl font-bold text-white">
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Upload ── */}
        <UploadPanel
          onUploadComplete={(uploadResponse, text) => {
            setData(uploadResponse);
            setSourceText(text);
          }}
        />

        {/* ── Results Grid ── */}
        {data && (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="animate-fade-in-up delay-1">
              <FeatureCard data={data} />
            </div>
            <div className="animate-fade-in-up delay-2">
              <RecommendationCard data={data} />
            </div>
            <div className="animate-fade-in-up delay-3">
              <MetricsCard data={data} />
            </div>
            <div className="animate-fade-in-up delay-4">
              <CompressAction
                data={data}
                algorithms={algorithms}
                sourceText={sourceText}
              />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}