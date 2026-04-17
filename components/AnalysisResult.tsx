"use client";

import { useState } from "react";
import {
  AnalysisResult,
  AnalysisHighlight,
  AnalysisWarning,
  AnalysisTranscriptSegment,
} from "@/lib/openrouter";

interface Props {
  result: AnalysisResult;
  onReset: () => void;
}

type Tab = "highlights" | "transcript" | "warnings";

const HIGHLIGHT_STYLES: Record<
  string,
  { label: string; bg: string; text: string; dot: string; ring: string }
> = {
  action_item: {
    label: "待办事项",
    bg: "bg-info/5",
    text: "text-info",
    dot: "bg-info",
    ring: "ring-info/15",
  },
  decision: {
    label: "决定",
    bg: "bg-success/5",
    text: "text-success",
    dot: "bg-success",
    ring: "ring-success/15",
  },
  key_point: {
    label: "关键要点",
    bg: "bg-accent/5",
    text: "text-accent",
    dot: "bg-accent",
    ring: "ring-accent/15",
  },
  deadline: {
    label: "截止日期",
    bg: "bg-warning/5",
    text: "text-warning",
    dot: "bg-warning",
    ring: "ring-warning/15",
  },
  question: {
    label: "待解决问题",
    bg: "bg-muted",
    text: "text-muted-foreground",
    dot: "bg-muted-foreground",
    ring: "ring-foreground/5",
  },
};

const SEVERITY_STYLES: Record<
  string,
  { label: string; bg: string; text: string; ring: string }
> = {
  high: {
    label: "高风险",
    bg: "bg-danger/5",
    text: "text-danger",
    ring: "ring-danger/20",
  },
  medium: {
    label: "中风险",
    bg: "bg-warning/5",
    text: "text-warning",
    ring: "ring-warning/20",
  },
  low: {
    label: "低风险",
    bg: "bg-muted",
    text: "text-muted-foreground",
    ring: "ring-foreground/5",
  },
};

const WARNING_TYPE_LABELS: Record<string, string> = {
  contradiction: "矛盾",
  evasion: "回避",
  pressure: "施压",
  sensitive_info: "敏感信息",
  manipulation: "操控",
  unusual_request: "异常请求",
  deception: "欺骗",
};

function TranscriptView({
  segments,
}: {
  segments: AnalysisTranscriptSegment[];
}) {
  return (
    <div className="space-y-1">
      {segments.map((seg, i) => (
        <div
          key={i}
          className="animate-fade-in rounded-lg px-3 py-2.5 hover:bg-muted/50 transition-colors"
          style={{ animationDelay: `${i * 30}ms` }}
        >
          <div className="flex items-baseline gap-3">
            <span className="text-[11px] font-mono text-accent shrink-0 w-10 tabular-nums">
              {seg.timestamp}
            </span>
            {seg.speaker && (
              <span className="text-[11px] font-semibold text-foreground/50 shrink-0">
                {seg.speaker}
              </span>
            )}
          </div>
          <p className="text-[13px] text-foreground/80 leading-relaxed mt-1 pl-[52px]">
            {seg.text}
          </p>
        </div>
      ))}
      {segments.length === 0 && (
        <p className="text-sm text-muted-foreground text-center py-10">
          暂无转录内容
        </p>
      )}
    </div>
  );
}

function HighlightsView({
  highlights,
}: {
  highlights: AnalysisHighlight[];
}) {
  return (
    <div className="space-y-2.5">
      {highlights.map((h, i) => {
        const style = HIGHLIGHT_STYLES[h.type] || HIGHLIGHT_STYLES.key_point;
        return (
          <div
            key={i}
            className={`${style.bg} rounded-xl p-4 ring-1 ${style.ring} animate-slide-up`}
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
              <span
                className={`text-[11px] font-semibold tracking-wider ${style.text}`}
              >
                {style.label}
              </span>
              <span className="text-[11px] font-mono text-muted-foreground ml-auto tabular-nums">
                {h.timestamp}
              </span>
            </div>
            <p className="text-[13px] text-foreground/85 leading-relaxed">
              「{h.text}」
            </p>
            <p className="text-[11px] text-muted-foreground mt-2 leading-relaxed">
              {h.reason}
            </p>
          </div>
        );
      })}
      {highlights.length === 0 && (
        <p className="text-sm text-muted-foreground text-center py-10">
          未发现重点内容
        </p>
      )}
    </div>
  );
}

function WarningsView({ warnings }: { warnings: AnalysisWarning[] }) {
  if (warnings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-14 text-center">
        <div className="w-12 h-12 rounded-full bg-success/10 ring-1 ring-success/20 flex items-center justify-center mb-3">
          <svg
            className="w-6 h-6 text-success"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <p className="text-sm font-medium text-foreground">一切正常</p>
        <p className="text-xs text-muted-foreground mt-1">
          未检测到可疑活动
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {warnings.map((w, i) => {
        const sev = SEVERITY_STYLES[w.severity] || SEVERITY_STYLES.low;
        const typeLabel = WARNING_TYPE_LABELS[w.type] || w.type.replace(/_/g, " ");
        return (
          <div
            key={i}
            className={`${sev.bg} rounded-xl p-4 ring-1 ${sev.ring} animate-slide-up`}
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <div className="flex items-center gap-2 mb-2">
              <svg
                className={`w-4 h-4 ${sev.text}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <span
                className={`text-[11px] font-bold tracking-wider ${sev.text}`}
              >
                {sev.label}
              </span>
              <span className="text-[11px] text-muted-foreground">
                {typeLabel}
              </span>
            </div>
            <p className="text-[13px] text-foreground/85 leading-relaxed">
              「{w.text}」
            </p>
            <p className="text-[11px] text-muted-foreground mt-2 leading-relaxed">
              {w.explanation}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export default function AnalysisResultView({ result, onReset }: Props) {
  const [tab, setTab] = useState<Tab>("highlights");
  const warningCount = result.warnings.length;

  return (
    <div className="flex flex-col flex-1 max-w-lg mx-auto w-full">
      {/* Sticky header */}
      <div className="sticky top-0 z-20 bg-card/80 backdrop-blur-xl border-b border-border/60 shadow-sm px-5 pt-4 pb-3">
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={onReset}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors active:scale-95"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 19l-7-7 7-7"
              />
            </svg>
            新录音
          </button>
          {warningCount > 0 && (
            <span className="text-[11px] font-bold bg-danger/10 text-danger px-2.5 py-1 rounded-full ring-1 ring-danger/15">
              {warningCount} 条警告
            </span>
          )}
        </div>

        {/* Summary */}
        <p className="text-[13px] text-foreground/75 leading-relaxed mb-4">
          {result.summary}
        </p>

        {/* Tabs */}
        <div className="flex gap-1 bg-muted rounded-xl p-1">
          {(
            [
              {
                key: "highlights" as Tab,
                label: "重点",
                count: result.highlights.length,
              },
              {
                key: "transcript" as Tab,
                label: "转录",
                count: result.transcript.length,
              },
              {
                key: "warnings" as Tab,
                label: "警告",
                count: warningCount,
              },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex-1 text-[12px] font-medium py-2 px-3 rounded-lg transition-all ${
                tab === t.key
                  ? "bg-card text-foreground shadow-sm ring-1 ring-foreground/[0.06]"
                  : "text-muted-foreground hover:text-foreground/70"
              }`}
            >
              {t.label}
              {t.count > 0 && (
                <span
                  className={`ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full ${
                    t.key === "warnings" && t.count > 0
                      ? "bg-danger/10 text-danger"
                      : "bg-foreground/5 text-muted-foreground"
                  }`}
                >
                  {t.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {tab === "transcript" && (
          <TranscriptView segments={result.transcript} />
        )}
        {tab === "highlights" && (
          <HighlightsView highlights={result.highlights} />
        )}
        {tab === "warnings" && <WarningsView warnings={result.warnings} />}
      </div>
    </div>
  );
}
