/* eslint-disable react/no-unescaped-entities */
"use client";

import { useMemo, useState } from "react";
import {
  CATEGORY_METADATA,
  DEFAULT_WEIGHTS,
  ScoreWeights,
  STOCKS,
  CategoryId,
  QualitativeTag,
  computeScorecard,
  formatNumber,
} from "@/data/stocks";

const MIN_SCORE = 2.5;
const MAX_SCORE = 5;

const qualitativeStyles: Record<QualitativeTag, string> = {
  "High Conviction": "bg-emerald-400/10 text-emerald-300 ring-emerald-400/30",
  "Strong Challenger": "bg-sky-400/10 text-sky-300 ring-sky-400/30",
  Accumulation: "bg-amber-400/10 text-amber-300 ring-amber-400/30",
  Watchlist: "bg-slate-400/10 text-slate-200 ring-slate-400/30",
  Avoid: "bg-rose-500/10 text-rose-300 ring-rose-500/30",
};

export default function Home() {
  const [search, setSearch] = useState("");
  const [selectedSectors, setSelectedSectors] = useState<string[]>([]);
  const [minScore, setMinScore] = useState(3.6);
  const [criticalOnly, setCriticalOnly] = useState(true);
  const [maxPe, setMaxPe] = useState<number | null>(40);
  const [weights, setWeights] = useState<ScoreWeights>(DEFAULT_WEIGHTS);

  const sectorOptions = useMemo(
    () => Array.from(new Set(STOCKS.map((stock) => stock.sector))).sort(),
    []
  );

  const scorecards = useMemo(() => {
    const filtered = STOCKS.map((stock) => computeScorecard(stock, weights))
      .filter((card) => {
        if (criticalOnly && card.disqualifications.length > 0) {
          return false;
        }

        if (card.weightedScore < minScore) {
          return false;
        }

        if (maxPe !== null && card.stock.fundamentals.pe > maxPe) {
          return false;
        }

        if (selectedSectors.length > 0 && !selectedSectors.includes(card.stock.sector)) {
          return false;
        }

        if (search.trim().length > 0) {
          const query = search.trim().toLowerCase();
          const haystack = `${card.stock.name} ${card.stock.ticker} ${card.stock.sector} ${card.stock.subSector}`.toLowerCase();
          if (!haystack.includes(query)) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => b.weightedScore - a.weightedScore);

    return filtered;
  }, [criticalOnly, maxPe, minScore, search, selectedSectors, weights]);

  const topPick = scorecards[0];
  const weightSum = useMemo(
    () => Object.values(weights).reduce((acc, value) => acc + value, 0),
    [weights]
  );

  const handleWeightChange = (category: CategoryId, value: number) => {
    setWeights((prev) => ({ ...prev, [category]: Number(value.toFixed(1)) }));
  };

  const handleToggleSector = (sector: string) => {
    setSelectedSectors((prev) =>
      prev.includes(sector) ? prev.filter((item) => item !== sector) : [...prev, sector]
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-6 pb-16 pt-12 lg:gap-12">
        <header className="space-y-6">
          <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium uppercase tracking-[0.18em] text-slate-200">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Ultimate Multibagger Screener
          </div>
          <div className="max-w-4xl space-y-4">
            <h1 className="text-4xl font-semibold leading-tight text-white sm:text-5xl">
              Find India's next multibagger with a governance-first, 7-factor playbook.
            </h1>
            <p className="text-lg text-slate-300 sm:text-xl">
              Score NSE & BSE listed companies across governance, scalability, moats, capital
              efficiency, catalysts, valuation, and inflection triggers. Tune the weights to match
              your conviction style and lock onto candidates that clear every critical gate.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-400">
            <span>Warning: Foundation & Moat scores below 3.0 auto-flag a stock as "Avoid".</span>
            <span>Insight: Scores are normalized weighted averages rounded to 2 decimals.</span>
          </div>
        </header>

        <main className="grid gap-10 lg:grid-cols-[360px_1fr]">
          <aside className="space-y-6">
            <section className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-emerald-500/5">
              <header className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-white">Scanner Filters</h2>
                  <p className="text-sm text-slate-400">
                    Stack governance quality with valuation discipline to surface high-probability
                    compounders.
                  </p>
                </div>
                <button
                  type="button"
                  className="text-xs font-semibold uppercase tracking-wide text-emerald-300 transition hover:text-emerald-200"
                  onClick={() => {
                    setSelectedSectors([]);
                    setSearch("");
                    setMinScore(3.6);
                    setCriticalOnly(true);
                    setMaxPe(40);
                    setWeights(DEFAULT_WEIGHTS);
                  }}
                >
                  Reset
                </button>
              </header>
              <div className="mt-6 space-y-5">
                <div className="space-y-2">
                  <label className="text-xs font-medium uppercase text-slate-400">
                    Search by name, ticker, industry
                  </label>
                  <input
                    type="text"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="e.g. Bajaj, Chemicals, NBFC"
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
                  />
                </div>

                <div className="space-y-2">
                  <label className="flex items-center justify-between text-xs font-medium uppercase text-slate-400">
                    <span>Minimum weighted score</span>
                    <span className="rounded-full bg-emerald-400/10 px-2 py-0.5 text-emerald-300">
                      {minScore.toFixed(1)}
                    </span>
                  </label>
                  <input
                    type="range"
                    min={MIN_SCORE}
                    max={MAX_SCORE}
                    step={0.1}
                    value={minScore}
                    onChange={(event) => setMinScore(Number(event.target.value))}
                    className="w-full accent-emerald-400"
                  />
                  <p className="text-xs text-slate-500">
                    Pull the slider right to demand higher conviction setups.
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="flex items-center justify-between text-xs font-medium uppercase text-slate-400">
                    <span>Maximum trailing P/E</span>
                    <span className="rounded-full bg-sky-400/10 px-2 py-0.5 text-sky-300">
                      {maxPe ? `${maxPe}` : "No cap"}
                    </span>
                  </label>
                  <input
                    type="range"
                    min={10}
                    max={80}
                    step={5}
                    value={maxPe ?? 80}
                    onChange={(event) => setMaxPe(Number(event.target.value))}
                    className="w-full accent-sky-400"
                  />
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <button
                      type="button"
                      onClick={() => setMaxPe(null)}
                      className="rounded-full border border-white/5 px-3 py-1 text-slate-300 transition hover:border-sky-400/50 hover:text-white"
                    >
                      Remove ceiling
                    </button>
                    <span>Filter frothy valuations unless catalysts justify.</span>
                  </div>
                </div>

                <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/30 px-4 py-3 text-sm">
                  <input
                    type="checkbox"
                    checked={criticalOnly}
                    onChange={(event) => setCriticalOnly(event.target.checked)}
                    className="h-4 w-4 accent-emerald-400"
                  />
                  <span className="text-slate-200">
                    Show only candidates clearing governance & moat kill-switch
                  </span>
                </label>

                <div className="space-y-3">
                  <p className="text-xs font-medium uppercase text-slate-400">Sector focus</p>
                  <div className="flex flex-wrap gap-2">
                    {sectorOptions.map((sector) => {
                      const active = selectedSectors.includes(sector);
                      return (
                        <button
                          key={sector}
                          type="button"
                          onClick={() => handleToggleSector(sector)}
                          className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                            active
                              ? "border-emerald-400/60 bg-emerald-400/15 text-emerald-200"
                              : "border-white/10 bg-white/5 text-slate-300 hover:border-emerald-400/30 hover:text-white"
                          }`}
                        >
                          {sector}
                        </button>
                      );
                    })}
                  </div>
                  {selectedSectors.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedSectors([])}
                      className="text-xs text-slate-400 underline underline-offset-4 transition hover:text-slate-200"
                    >
                      Clear sectors
                    </button>
                  )}
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-emerald-500/20 bg-emerald-500/10 p-6">
              <header className="mb-5 space-y-2">
                <h2 className="text-lg font-semibold text-white">Weighting Engine</h2>
                <p className="text-sm text-emerald-100/80">
                  Allocate emphasis across the 7-part framework. We normalize automatically, so feel
                  free to overweight your conviction pillars.
                </p>
                <div className="flex items-center gap-3 text-xs text-emerald-200/80">
                  <span className="rounded-full border border-emerald-300/40 bg-emerald-300/10 px-2 py-1">
                    Total emphasis: {weightSum.toFixed(1)}
                  </span>
                  <button
                    type="button"
                    className="underline-offset-4 hover:underline"
                    onClick={() => setWeights(DEFAULT_WEIGHTS)}
                  >
                    Default blend
                  </button>
                  <button
                    type="button"
                    className="underline-offset-4 hover:underline"
                    onClick={() =>
                      setWeights({
                        foundation: 1,
                        businessEngine: 1,
                        competitiveMoat: 1,
                        financials: 1,
                        growthCatalysts: 1,
                        valuationRisk: 1,
                        inflection: 1,
                      })
                    }
                  >
                    Equal weights
                  </button>
                </div>
              </header>
              <div className="space-y-5">
                {(Object.keys(CATEGORY_METADATA) as CategoryId[]).map((category) => {
                  const meta = CATEGORY_METADATA[category];
                  return (
                    <div key={category} className="rounded-2xl bg-emerald-300/5 p-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-semibold text-emerald-100">
                            {meta.label}
                          </p>
                          <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-xs text-emerald-200">
                            Weight {weights[category].toFixed(1)}x
                          </span>
                        </div>
                        <p className="text-xs text-emerald-100/70">{meta.description}</p>
                        {meta.critical && (
                          <p className="text-[11px] uppercase tracking-wide text-emerald-200/70">
                            Critical gate - score &lt; 3 auto blocks
                          </p>
                        )}
                      </div>
                      <input
                        type="range"
                        min={0.6}
                        max={2.2}
                        step={0.1}
                        value={weights[category]}
                        onChange={(event) =>
                          handleWeightChange(category, Number(event.target.value))
                        }
                        className="mt-3 w-full accent-emerald-300"
                      />
                    </div>
                  );
                })}
              </div>
            </section>
          </aside>

          <section className="space-y-6">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-emerald-500/10">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-400">Qualified ideas</p>
                  <p className="text-3xl font-semibold text-white">
                    {scorecards.length}{" "}
                    <span className="text-base font-normal text-slate-400">
                      out of {STOCKS.length}
                    </span>
                  </p>
                </div>
                {topPick ? (
                  <div className="flex flex-col gap-1 text-right">
                    <p className="text-xs uppercase tracking-wide text-slate-400">Top conviction</p>
                    <p className="text-lg font-semibold text-white">
                      {topPick.stock.name}{" "}
                      <span className="text-sm text-slate-400">
                        ({topPick.stock.ticker} | {topPick.stock.exchange})
                      </span>
                    </p>
                    <p className="text-sm text-emerald-300">
                      Score {topPick.weightedScore} | {topPick.qualitative}
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-rose-300">
                    No stocks fit the current constraints. Relax filters or weights.
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-6">
              {scorecards.length === 0 && (
                <div className="rounded-3xl border border-rose-500/20 bg-rose-500/10 p-8 text-center text-rose-100">
                  <p className="text-lg font-semibold">Zero matches with current filters.</p>
                  <p className="mt-2 text-sm text-rose-50/70">
                    Consider lowering the minimum weighted score, widening the valuation band, or
                    disabling the kill-switch constraint.
                  </p>
                </div>
              )}

              {scorecards.map((card) => (
                <article
                  key={card.stock.ticker}
                  className="flex flex-col gap-6 rounded-3xl border border-white/10 bg-white/[0.08] p-6 backdrop-blur-md transition hover:border-emerald-400/40 hover:bg-white/[0.12]"
                >
                  <header className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-emerald-200">
                          {card.stock.exchange}
                        </span>
                        <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-slate-200">
                          {card.stock.sector} | {card.stock.subSector}
                        </span>
                        <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-slate-200">
                          Rs {formatNumber(card.stock.marketCapCr)} Cr mcap
                        </span>
                      </div>
                      <h3 className="text-2xl font-semibold text-white">
                        {card.stock.name}{" "}
                        <span className="text-lg font-normal text-slate-400">
                          ({card.stock.ticker})
                        </span>
                      </h3>
                      <p className="text-sm text-slate-200/80">{card.stock.narrative}</p>
                    </div>
                    <div className="flex flex-col items-end gap-3">
                      <span
                        className={`flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ring-1 ${qualitativeStyles[card.qualitative]}`}
                      >
                        {card.qualitative}
                        <span className="text-xs font-normal text-white/70">
                          Score {card.weightedScore}
                        </span>
                      </span>
                      {card.disqualifications.length > 0 && (
                        <div className="space-y-2 text-right">
                          {card.disqualifications.map((issue) => (
                            <p
                              key={issue}
                              className="text-xs font-semibold uppercase tracking-wide text-rose-200"
                            >
                              {issue}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  </header>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                      <p className="text-xs font-semibold uppercase text-slate-400">
                        Framework Breakdown
                      </p>
                      <dl className="mt-3 space-y-3">
                        {(Object.keys(CATEGORY_METADATA) as CategoryId[]).map((category) => (
                          <div key={category} className="flex items-center justify-between gap-3">
                            <div>
                              <dt className="text-sm text-slate-200">
                                {CATEGORY_METADATA[category].label.split(":")[0]}
                              </dt>
                              <dd className="text-xs text-slate-500">
                                Score {card.stock.metrics[category].toFixed(1)} | weight {" "}
                                {weights[category].toFixed(1)}x
                              </dd>
                            </div>
                            <div className="relative h-2 w-28 rounded-full bg-slate-800">
                              <div
                                className="absolute inset-y-0 left-0 rounded-full bg-emerald-400"
                                style={{
                                  width: `${(card.stock.metrics[category] / MAX_SCORE) * 100}%`,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </dl>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                      <p className="text-xs font-semibold uppercase text-slate-400">
                        Financial Snapshot
                      </p>
                      <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <p className="text-slate-400">Promoter holding</p>
                          <p className="text-white font-semibold">
                            {card.stock.fundamentals.promoterHolding}%
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-400">Pledged shares</p>
                          <p className="text-white font-semibold">
                            {card.stock.fundamentals.promoterPledge}%
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-400">Revenue CAGR (5Y)</p>
                          <p className="text-white font-semibold">
                            {card.stock.fundamentals.revenueCagr5Y}%
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-400">PAT CAGR (5Y)</p>
                          <p className="text-white font-semibold">
                            {card.stock.fundamentals.patCagr5Y}%
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-400">ROE / ROCE</p>
                          <p className="text-white font-semibold">
                            {card.stock.fundamentals.roe}% / {card.stock.fundamentals.roce}%
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-400">Debt / Equity</p>
                          <p className="text-white font-semibold">
                            {card.stock.fundamentals.debtToEquity}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-400">Op margin</p>
                          <p className="text-white font-semibold">
                            {card.stock.fundamentals.operatingMargin}%
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-400">FCF growth (5Y)</p>
                          <p className="text-white font-semibold">
                            {card.stock.fundamentals.freeCashFlowGrowth}%
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-400">P/E | PEG</p>
                          <p className="text-white font-semibold">
                            {card.stock.fundamentals.pe} | {card.stock.fundamentals.peg}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-4">
                      <p className="text-xs font-semibold uppercase text-emerald-200">
                        Growth Catalysts
                      </p>
                      <ul className="mt-3 space-y-2 text-sm text-emerald-100">
                        {card.stock.highlights.map((highlight) => (
                          <li key={highlight} className="flex items-start gap-2">
                            <span className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-300" />
                            <span>{highlight}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-2xl border border-amber-400/20 bg-amber-400/10 p-4">
                      <p className="text-xs font-semibold uppercase text-amber-200">
                        Vigilance Monitor
                      </p>
                      <ul className="mt-3 space-y-2 text-sm text-amber-100/90">
                        {card.stock.watchItems.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span className="mt-1 h-1.5 w-1.5 rounded-full bg-amber-300" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
