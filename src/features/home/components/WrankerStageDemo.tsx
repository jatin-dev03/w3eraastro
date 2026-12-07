"use client";
/**
 * WRanker SEO Product Demo — StageShow implementation
 *
 * Story: "Run an SEO crawl → health improves → ranking intelligence arrives"
 * Layout: 720×400 wide / 358×440 compact
 * Gold reference: hero-demo (cursor interaction + satellite arrival at payoff)
 *
 * Framing: the wide window reserves a quiet right margin for the satellite;
 * compact uses a full-height dashboard with Position History inline.
 *
 * Beat timings (~11s story):
 *   0–1.0s   Open on complete Site Audit — works as a still
 *   1.0–3.0s Cursor to Run Crawl, click, crawling state
 *   3.0–7.5s Metrics count up, trend redraws, issues resolve
 *   7.5–10s  Position History satellite arrives from right
 *   10–11s   Hold the completed payoff
 */
import React, { useCallback, useState } from "react";
import "./stageshow-kit/stageshow.css";
import "./wranker-stage-demo.css";
import {
  Stage,
  Window,
  Bar,
  Text,
  Count,
  Roll,
  Chart,
  Badge,
  Button,
  Row,
  Tabs,
  type Act,
} from "./stageshow-kit";
import { Pause, Play, RotateCcw } from "lucide-react";

// ─── Scene state ─────────────────────────────────────────────────────────────

type S = {
  crawling: boolean;
  crawled: boolean;
  health: number;
  critical: number;
  warnings: number;
  pages: number;
  trendData: number[];
  /** Position History satellite */
  satellite: boolean;
  rankPos: number;
  rankImprovement: number;
  posData: number[];
};

const INITIAL: S = {
  crawling: false,
  crawled: false,
  health: 74,
  critical: 12,
  warnings: 21,
  pages: 1162,
  trendData: [62, 65, 68, 71, 74],
  satellite: false,
  rankPos: 18,
  rankImprovement: 0,
  posData: [20, 18, 16, 14, 11, 8, 5, 3],
};

// Poster: completed payoff frame shown under reduced motion + as thumbnail
const POSTER: S = {
  crawling: false,
  crawled: true,
  health: 86,
  critical: 7,
  warnings: 14,
  pages: 1312,
  trendData: [62, 65, 68, 74, 80, 86],
  satellite: true,
  rankPos: 3,
  rankImprovement: 15,
  posData: [20, 18, 16, 14, 11, 8, 5, 3],
};

// ─── Script ──────────────────────────────────────────────────────────────────

async function script(a: Act<S>, onComplete: () => void) {
  // Beat 1: Hold on the opening Site Audit — readable as a still
  await a.wait(1000);

  // Beat 2: Move cursor to Run Crawl and click it
  a.mark("crawl");
  await a.move("btn-crawl");
  await a.wait(200);
  await a.click();
  a.set({ crawling: true });
  await a.wait(700);

  // Beat 3: Crawl completes — metrics roll in together, chart redraws
  a.put({
    crawling: false,
    crawled: true,
    health: 86,
    critical: 7,
    warnings: 14,
    pages: 1312,
    trendData: [62, 65, 68, 74, 80, 86],
  });
  a.mark("crawl-complete");
  await a.wait(2500);

  // Beat 4: Position History satellite arrives from the right
  a.mark("position-history");
  a.put({ satellite: true });
  await a.wait(900);
  // Rank position improves — count rolls down
  a.put({ rankPos: 3, rankImprovement: 15 });
  await a.wait(2200);

  // Beat 5: Hold the payoff
  a.mark("payoff");
  await a.wait(2600);
  onComplete();
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function WrankerStageDemo() {
  const [paused, setPaused] = useState(false);
  const [replaySeed, setReplaySeed] = useState(0);
  const [completed, setCompleted] = useState(false);
  const onComplete = useCallback(() => setCompleted(true), []);
  const runScript = useCallback(
    (act: Act<S>) => script(act, onComplete),
    [onComplete],
  );

  return (
    <div className="wr-demo-shell">
      {/*
       * No extra well wrapper — the Stage is the shot.
       * The stage's own ground (light blue gradient) is the background.
       * Rounded corners and overflow:hidden live on the stage's .ss-stage.
       */}
      <WrankerStage key={replaySeed} paused={paused} script={runScript} />

      {/* Playback controls below the stage */}
      <div className="wr-demo-controls">
        <span className="wr-demo-label">
          Interactive WRanker workspace preview — Site Audit, GSC + GA4 &amp; AI Visibility
        </span>
        <div className="wr-demo-buttons">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="wr-demo-btn"
            aria-label={paused ? "Play demo" : "Pause demo"}
            disabled={completed}
          >
            {paused ? (
              <>
                <Play className="wr-demo-btn__icon" aria-hidden="true" />
                <span>Resume</span>
              </>
            ) : (
              <>
                <Pause className="wr-demo-btn__icon" aria-hidden="true" />
                <span>Pause</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setPaused(false);
              setCompleted(false);
              setReplaySeed((n) => n + 1);
            }}
            className="wr-demo-btn"
            aria-label="Replay demo"
          >
            <RotateCcw className="wr-demo-btn__icon" aria-hidden="true" />
            <span>Replay</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Stage (separated so key-based remount is scoped) ────────────────────────

function WrankerStage({
  paused,
  script: runScript,
}: {
  paused: boolean;
  script: (act: Act<S>) => Promise<void>;
}) {
  return (
    <Stage<S>
      width={720}
      height={400}
      compact={{ below: 640, width: 358, height: 440 }}
      initial={INITIAL}
      poster={POSTER}
      script={runScript}
      paused={paused}
      play="once"
      fidelity="realistic"
      greys="cool"
      cursor={{
        style: "arrow",
        at: { wide: { x: 480, y: 230 }, compact: { x: 230, y: 300 } },
        ripple: true,
      }}
      tokens={{
        "--ss-accent":       "#1090D0",
        "--ss-accent-soft":  "#EEF6FB",
        "--ss-accent-text":  "#045E8B",
        "--ss-well":         "#EAF4FB",
        "--ss-canvas":       "#F4F9FD",
        "--ss-surface":      "#FFFFFF",
        "--ss-radius-window": "10px",
        "--ss-radius-lg":    "10px",
        "--ss-radius-md":    "8px",
        "--ss-radius-sm":    "6px",
        "--ss-font":         '"Inter", system-ui, sans-serif',
      }}
      className="wr-stage"
    >
      {(s, _rect, layout) => {
        const compact = layout === "compact";
        return (
          <>
            {/* ── Main WRanker App Window ───────────────────────────────── */}
            {/*
             * Corner bleed: left 32px, top 24px.
             * Wide:    width 660px → right edge at 692 (28px inside stage)
             *          height 440px → bottom at 464 (64px off stage bottom)
             * Compact: 326×408px inside a balanced 16px gutter.
             * No `receded` — the hero must stay fully opaque at all times.
             */}
            <Window
              url="app.wranker.com/site-audit"
              urlShape="pill"
              lights="color"
              className="wr-window"
              body={{ className: "wr-window-body" }}
            >
              {/* ── Top bar: tabs + Run Crawl ─────────────────────────── */}
              <div className="wr-header">
                <Tabs
                  items={compact
                    ? ["Site Audit", "Keywords"]
                    : ["Site Audit", "AI Visibility", "Keyword Insights"]
                  }
                  value={0}
                  targets={["tab-audit", "tab-ai", "tab-kw"]}
                />
                <Button
                  data-target="btn-crawl"
                  variant="primary"
                  size="small"
                  className="wr-crawl-btn"
                >
                  {s.crawling ? "Crawling…" : s.crawled ? "✓ Updated" : "Run Crawl"}
                </Button>
              </div>

              {/* ── Section heading ──────────────────────────────────── */}
              <div className="wr-section-head">
                <div>
                  <Text className="wr-section-title">Site Audit Summary</Text>
                  <span className="wr-section-sub">
                    harbordental.example ·{" "}
                    <Count
                      className="wr-section-pages"
                      value={s.pages}
                      duration={1200}
                      format={(n) => `${Math.round(n).toLocaleString("en-US")} pages`}
                    />
                  </span>
                </div>
                <div className="wr-section-badges">
                  <Badge tone="accent">Wranker crawler + GSC</Badge>
                </div>
              </div>

              {/* ── KPI strip ────────────────────────────────────────── */}
              <div className="wr-kpi-strip" data-compact={compact || undefined}>
                <KpiCard label="Site health"    value={s.health}   color="#1090D0" />
                <KpiCard label="Critical issues" value={s.critical} color="#D92B45" />
                {!compact && (
                  <>
                    <KpiCard label="Security issues" value={s.crawled ? 2 : 3} color="#059669" />
                    <KpiCard label="Pages crawled"   value={s.pages}           color="#1090D0" />
                  </>
                )}
              </div>

              {compact && (
                <div className="wr-compact-chart">
                  <Text className="wr-compact-chart-label">Site health · last 5 crawls</Text>
                  <Chart
                    data={s.trendData}
                    width={260}
                    height={36}
                    show
                    area
                    dot
                  />
                </div>
              )}

              {/* ── Lower section ────────────────────────────────────── */}
              {!compact && <div className="wr-lower">
                {/* Audit Trend chart */}
                <div className="wr-chart-panel">
                  <div className="wr-chart-head">
                    <Text className="wr-panel-label">Audit trend · last 5</Text>
                    <Text className="wr-panel-meta">SEO Score</Text>
                  </div>
                  <Chart
                    data={s.trendData}
                    width={172}
                    height={44}
                    show
                    area
                    dot
                  />
                </div>

                <div className="wr-breakdown-panel">
                  <Text className="wr-panel-label">Issue breakdown</Text>
                  <div className="wr-breakdown-rows">
                    <SeverityRow label="Critical" value={s.crawled ? "7 · 10%"  : "12 · 15%"} color="#D92B45" />
                    <SeverityRow label="Warning"  value={s.crawled ? "14 · 21%" : "21 · 26%"} color="#E8880A" />
                    <SeverityRow label="Info"     value="34 · 42%"                            color="#1090D0" />
                  </div>
                </div>
              </div>}

              {/* ── Bottom row: keyword positions + task + performance ─ */}
              {!compact && (
                <div className="wr-bottom-strip">
                  {/* Keyword positions mini-card */}
                  <div className="wr-bottom-card wr-bottom-card--kw">
                    <Text className="wr-bottom-card-label">Keyword positions</Text>
                    <div className="wr-kw-rows">
                      <KwRow label="Top 3"    value="14" pct="17%" />
                      <KwRow label="4–10"     value="20" pct="27%" />
                      <KwRow label="11–20"    value="23" pct="31%" />
                      <KwRow label="Not rank" value="13" pct="13%" />
                    </div>
                  </div>

                  {/* SEO Task board card */}
                  <div className="wr-bottom-card wr-bottom-card--task">
                    <div className="wr-task-head">
                      <Badge tone="success" dot>Completed</Badge>
                      <Bar w={40} h={5} tone={2} />
                    </div>
                    <Text className="wr-task-title">Fix 41 broken links</Text>
                    <div className="wr-task-meta">
                      <Badge tone="danger">High</Badge>
                      <Bar w={32} h={5} tone={3} />
                      <Bar w={18} h={18} r={9} tone={2} />
                      <Bar w={28} h={5} tone={2} />
                    </div>
                    <Text className="wr-task-due">Due Oct 24</Text>
                  </div>

                  {/* Performance metrics */}
                  <div className="wr-bottom-card wr-bottom-card--perf">
                    <PerfMetric
                      label="Search clicks"
                      value="12.4K"
                      delta="+18.2%"
                      positive
                    />
                    <div className="wr-perf-divider" />
                    <PerfMetric
                      label="Top 10 keywords"
                      value="34"
                      delta="+6"
                      positive
                    />
                    <div className="wr-perf-divider" />
                    <PerfMetric
                      label="AI mention rate"
                      value="38%"
                      delta="+7 pts"
                      positive
                    />
                  </div>
                </div>
              )}
            </Window>

            {compact && (
              <div className="wr-compact-summary">
                <div className="wr-compact-row">
                  <Text className="wr-compact-label">Keyword positions</Text>
                  <Text className="wr-compact-value">34 in top 10</Text>
                </div>
                <div className="wr-compact-row">
                  <Text className="wr-compact-label">Task board</Text>
                  <Text className="wr-compact-value">41 links fixed</Text>
                </div>
                <div className="wr-compact-row">
                  <Text className="wr-compact-label">Performance</Text>
                  <Text className="wr-compact-value">12.4K clicks · 38% AI</Text>
                </div>
                <div className="wr-compact-row">
                  <Text className="wr-compact-label">Position history</Text>
                  <span className="wr-compact-value">
                    <Count
                      value={s.rankPos}
                      duration={900}
                      format={(n) => `#${Math.round(n)}`}
                    />
                    {s.rankImprovement > 0 && (
                      <span className="wr-compact-delta"> +{s.rankImprovement}</span>
                    )}
                  </span>
                </div>
              </div>
            )}

            {/* ── Position History Satellite ─────────────────────────────── */}
            {/* Position History overlaps the window's reserved right margin. */}
            {!compact && <div
              className="wr-satellite"
              data-show={s.satellite || undefined}
            >
              {/* Head: title left, rank right */}
              <div className="wr-sat-head">
                <Text className="wr-sat-title">Position history</Text>
                <div className="wr-sat-rank-wrap">
                  <Count
                    className="wr-sat-rank-num"
                    value={s.rankPos}
                    duration={900}
                    format={(n) => `Position ${Math.round(n)}`}
                  />
                  {s.rankImprovement > 0 && (
                    <Text className="wr-sat-rank-delta">
                      {`+${s.rankImprovement} from Position ${s.rankPos + s.rankImprovement}`}
                    </Text>
                  )}
                </div>
              </div>

              <Text className="wr-sat-query">
                emergency dentist bristol · Mobile · Bristol
              </Text>
              <Text className="wr-sat-axis-hint">
                Weekly position · lower is better
              </Text>

              {/* Y-axis labels + chart */}
              <div className="wr-sat-chart-row">
                <div className="wr-sat-y-axis">
                  {["1", "5", "10", "15", "20"].map((v) => (
                    <span key={v} className="wr-sat-y-tick">{v}</span>
                  ))}
                </div>
                {/* Invert: posData are raw positions (lower=better); chart
                    expects higher numbers higher. max=22 so pos 1 ≈ top. */}
                <Chart
                  data={s.posData.map((v) => 22 - v)}
                  width={200}
                  height={60}
                  show={s.satellite}
                  area
                  dot
                  max={21}
                />
              </div>

              <div className="wr-sat-x-axis">
                {["25 Aug", "8 Sep", "22 Sep", "6 Oct", "20 Oct"].map((d) => (
                  <span key={d} className="wr-sat-x-tick">{d}</span>
                ))}
              </div>
            </div>}
          </>
        );
      }}
    </Stage>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function KpiCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="wr-kpi">
      <Text className="wr-kpi-label">{label}</Text>
      <Count
        className="wr-kpi-value"
        value={value}
        duration={1200}
        style={{ color }}
      />
    </div>
  );
}

function SeverityRow({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="wr-sev-row">
      <span className="wr-sev-dot" style={{ background: color }} />
      <Text className="wr-sev-label">{label}</Text>
      <Roll variant="fade" className="wr-sev-value">{value}</Roll>
    </div>
  );
}

function KwRow({
  label,
  value,
  pct,
}: {
  label: string;
  value: string;
  pct: string;
}) {
  return (
    <div className="wr-kw-row">
      <Text className="wr-kw-label">{label}</Text>
      <Text className="wr-kw-value">{value}</Text>
      <Text className="wr-kw-pct">{pct}</Text>
    </div>
  );
}

function PerfMetric({
  label,
  value,
  delta,
  positive,
}: {
  label: string;
  value: string;
  delta: string;
  positive?: boolean;
}) {
  return (
    <div className="wr-perf-metric">
      <Text className="wr-perf-label">{label}</Text>
      <Text className="wr-perf-value">{value}</Text>
      <Text className="wr-perf-delta" data-positive={positive || undefined}>
        {delta}
      </Text>
    </div>
  );
}
