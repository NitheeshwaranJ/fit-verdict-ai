"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, Loader2 } from "lucide-react";
import { Card, Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { VerdictGauge } from "@/components/verdict-gauge";
import { AnalysisRecord, ApiError, getAnalysis } from "@/lib/api";

const VERDICT_TONE = {
  Qualified: "teal",
  "Almost There": "gold",
  "Not Yet": "rust",
} as const;

const POLL_INTERVAL_MS = 2000;
const MAX_POLL_ATTEMPTS = 30;

export default function AnalysisResultPage() {
  const params = useParams<{ id: string }>();
  const [analysis, setAnalysis] = useState<AnalysisRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const attemptsRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;

    async function poll() {
      try {
        const result = await getAnalysis(params.id);
        if (cancelled) return;
        setAnalysis(result);

        const inProgress = result.status === "pending" || result.status === "processing";
        attemptsRef.current += 1;

        if (inProgress && attemptsRef.current < MAX_POLL_ATTEMPTS) {
          timer = setTimeout(poll, POLL_INTERVAL_MS);
        } else if (inProgress) {
          setError("This analysis is taking longer than expected. Please check back shortly.");
        }
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof ApiError ? err.message : "Could not load this analysis result."
        );
      }
    }

    poll();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [params.id]);

  return (
    <main className="mx-auto max-w-4xl px-6 pb-32">
      <nav className="flex items-center justify-between py-8">
        <Link href="/" className="font-display text-lg font-semibold tracking-tight">
          Fit Verdict <span className="text-signal-gold">AI</span>
        </Link>
        <Link href="/upload">
          <Button variant="secondary" size="sm">
            <ArrowLeft className="h-3.5 w-3.5" />
            New analysis
          </Button>
        </Link>
      </nav>

      {error && !analysis && (
        <div className="mt-10 flex items-start gap-3 rounded-xl border border-signal-rust/40 bg-signal-rust/10 px-4 py-3 text-sm text-signal-rust">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!analysis && !error && (
        <div className="mt-24 flex flex-col items-center gap-4 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-signal-gold" />
          <p className="font-mono text-xs uppercase tracking-wider text-ink-dim">
            Loading analysis…
          </p>
        </div>
      )}

      {analysis && (analysis.status === "pending" || analysis.status === "processing") && (
        <ProcessingState />
      )}

      {analysis && analysis.status === "failed" && (
        <FailedState message={analysis.error_message} />
      )}

      {analysis && analysis.status === "complete" && <CompleteState analysis={analysis} />}
    </main>
  );
}

function ProcessingState() {
  return (
    <div className="mt-16 flex flex-col items-center gap-8 text-center">
      <div className="relative flex h-20 w-20 items-center justify-center">
        <span className="absolute h-full w-full animate-ping rounded-full bg-signal-gold/20" />
        <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-signal-gold/10">
          <Loader2 className="h-6 w-6 animate-spin text-signal-gold" />
        </span>
      </div>
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">
          Comparing your documents
        </h1>
        <p className="mt-2 max-w-sm text-sm text-ink-dim">
          The analysis engine is reading both documents and weighing skills,
          experience, and domain alignment. This usually takes a few seconds.
        </p>
      </div>
      <div className="flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-1.5 w-1.5 animate-pulseDot rounded-full bg-signal-gold"
            style={{ animationDelay: `${i * 0.2}s` }}
          />
        ))}
      </div>
    </div>
  );
}

function FailedState({ message }: { message: string }) {
  return (
    <div className="mt-16 flex flex-col items-center gap-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-signal-rust/10">
        <AlertTriangle className="h-6 w-6 text-signal-rust" />
      </div>
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">
          The analysis couldn&apos;t be completed
        </h1>
        <p className="mt-2 max-w-md text-sm text-ink-dim">
          {message || "The analysis engine ran into an error. Please try running the analysis again."}
        </p>
      </div>
      <Link href="/upload">
        <Button>Try again</Button>
      </Link>
    </div>
  );
}

function CompleteState({ analysis }: { analysis: AnalysisRecord }) {
  const verdict = analysis.verdict as keyof typeof VERDICT_TONE;

  return (
    <div className="mt-6 animate-rise">
      <div className="mb-2">
        <span className="eyebrow">Result</span>
        <h1 className="mt-2 font-display text-3xl font-semibold text-ink">
          Compatibility verdict
        </h1>
      </div>

      <Card className="mt-8 grid gap-8 p-8 md:grid-cols-[auto_1fr] md:items-center">
        <VerdictGauge verdict={analysis.verdict as never} />
        <div>
          <Badge tone={VERDICT_TONE[verdict]} className="text-sm">
            {analysis.verdict}
          </Badge>
          <h2 className="mt-4 font-display text-xl font-semibold text-ink">
            Why this verdict
          </h2>
          <ul className="mt-4 space-y-3">
            {analysis.reasons.map((reason, i) => (
              <li key={i} className="flex gap-3 text-sm text-ink-dim">
                <span className="mt-0.5 font-mono text-xs text-signal-gold">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>
      </Card>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <DocumentSummaryCard
          label="Document A — Profile"
          fileName={analysis.profile_document.file_name}
          content={analysis.profile_document.content}
        />
        <DocumentSummaryCard
          label="Document B — Requirement"
          fileName={analysis.requirement_document.file_name}
          content={analysis.requirement_document.content}
        />
      </div>

      <Card className="mt-6 flex flex-wrap items-center justify-between gap-4 px-6 py-4">
        <div className="font-mono text-xs uppercase tracking-wider text-ink-dim">
          Analysis ID: {analysis.id}
        </div>
        <div className="font-mono text-xs uppercase tracking-wider text-ink-dim">
          {new Date(analysis.created_at).toLocaleString()}
        </div>
      </Card>
    </div>
  );
}

function DocumentSummaryCard({
  label,
  fileName,
  content,
}: {
  label: string;
  fileName: string;
  content: string;
}) {
  const preview = content.length > 320 ? `${content.slice(0, 320)}…` : content;
  return (
    <Card className="p-6">
      <span className="eyebrow">{label}</span>
      <p className="mt-1 text-sm font-medium text-ink">{fileName}</p>
      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-dim">
        {preview}
      </p>
    </Card>
  );
}
