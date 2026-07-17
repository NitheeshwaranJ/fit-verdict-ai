import Link from "next/link";
import { ArrowRight, FileSearch, Gauge, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { VerdictGauge } from "@/components/verdict-gauge";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-6 pb-32">
      <nav className="flex items-center justify-between py-8">
        <span className="font-display text-lg font-semibold tracking-tight">
          Fit Verdict <span className="text-signal-gold">AI</span>
        </span>
        <Link href="/upload">
          <Button size="sm">Start an analysis</Button>
        </Link>
      </nav>

      {/* Hero */}
      <section className="grid gap-12 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <span className="eyebrow">Two documents in. One verdict out.</span>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-5xl">
            Read the alignment between any two documents
            <span className="text-signal-gold">, instantly.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-ink-dim">
            Upload a profile document and a requirement document. Fit Verdict AI
            compares them across skills, experience, technologies, and domain
            knowledge, then hands back a clear verdict with three concrete
            reasons behind it.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link href="/upload">
              <Button size="lg">
                Analyze two documents
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <span className="font-mono text-xs uppercase tracking-wider text-ink-dim">
              No sign-up required
            </span>
          </div>
        </div>

        <Card className="dot-grid flex flex-col items-center justify-center gap-6 p-10">
          <VerdictGauge verdict="Almost There" />
          <div className="w-full rounded-xl border border-base-line bg-base px-4 py-3 text-center">
            <p className="font-mono text-xs uppercase tracking-wider text-signal-gold">
              Almost There
            </p>
            <p className="mt-1 text-sm text-ink-dim">
              Strong alignment on core technologies, one notable gap in domain depth.
            </p>
          </div>
        </Card>
      </section>

      {/* How it works — a real 3-step sequence, so numbering is meaningful */}
      <section className="py-16">
        <span className="eyebrow">How it works</span>
        <h2 className="mt-2 font-display text-2xl font-semibold text-ink">
          Three steps from documents to verdict
        </h2>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              step: "01",
              icon: FileSearch,
              title: "Submit both documents",
              body: "Upload PDF, DOCX, or TXT files — or paste text directly — for your profile document and your requirement document.",
            },
            {
              step: "02",
              icon: Gauge,
              title: "AI reads the alignment",
              body: "The analysis engine compares skills, experience, technologies, tools, and domain knowledge across both documents.",
            },
            {
              step: "03",
              icon: ListChecks,
              title: "Get a verdict and reasons",
              body: "Receive a clear verdict — Qualified, Almost There, or Not Yet — backed by three concise, specific reasons.",
            },
          ].map(({ step, icon: Icon, title, body }) => (
            <Card key={step} className="p-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-ink-dim">{step}</span>
                <Icon className="h-5 w-5 text-signal-gold" />
              </div>
              <h3 className="mt-4 font-display text-base font-semibold text-ink">
                {title}
              </h3>
              <p className="mt-2 text-sm text-ink-dim">{body}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Verdict legend */}
      <section className="py-16">
        <span className="eyebrow">Verdict scale</span>
        <h2 className="mt-2 font-display text-2xl font-semibold text-ink">
          Three readings, always explained
        </h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <Card className="border-signal-rust/30 p-6">
            <p className="font-mono text-xs uppercase tracking-wider text-signal-rust">
              Not Yet
            </p>
            <p className="mt-2 text-sm text-ink-dim">
              Significant gaps against the requirement document — the core needs
              aren&apos;t met yet.
            </p>
          </Card>
          <Card className="border-signal-gold/30 p-6">
            <p className="font-mono text-xs uppercase tracking-wider text-signal-gold">
              Almost There
            </p>
            <p className="mt-2 text-sm text-ink-dim">
              Solid partial alignment, with a few clear gaps worth closing.
            </p>
          </Card>
          <Card className="border-signal-teal/30 p-6">
            <p className="font-mono text-xs uppercase tracking-wider text-signal-teal">
              Qualified
            </p>
            <p className="mt-2 text-sm text-ink-dim">
              Strong alignment across the dimensions that matter most.
            </p>
          </Card>
        </div>
      </section>

      <section className="rounded-2xl border border-base-line bg-base-raised px-8 py-14 text-center">
        <h2 className="font-display text-2xl font-semibold text-ink">
          Ready to see how two documents line up?
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm text-ink-dim">
          It takes under a minute to upload both documents and read the verdict.
        </p>
        <Link href="/upload" className="mt-6 inline-block">
          <Button size="lg">
            Start an analysis
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </section>
    </main>
  );
}
