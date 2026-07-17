"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { DocumentInputPanel, DocumentInputValue } from "@/components/document-input-panel";
import { Button } from "@/components/ui/button";
import { ApiError, runAnalysis, uploadDocument } from "@/lib/api";

type Stage = "idle" | "uploading-profile" | "uploading-requirement" | "analyzing";

const STAGE_LABEL: Record<Stage, string> = {
  idle: "",
  "uploading-profile": "Reading your profile document…",
  "uploading-requirement": "Reading the requirement document…",
  analyzing: "Comparing both documents…",
};

export default function UploadPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<DocumentInputValue>({});
  const [requirement, setRequirement] = useState<DocumentInputValue>({});
  const [stage, setStage] = useState<Stage>("idle");
  const [error, setError] = useState<string | null>(null);

  const isBusy = stage !== "idle";
  const canSubmit =
    (!!profile.file || !!profile.text?.trim()) &&
    (!!requirement.file || !!requirement.text?.trim());

  async function handleSubmit() {
    setError(null);
    try {
      setStage("uploading-profile");
      const profileDoc = await uploadDocument({
        type: "profile",
        file: profile.file,
        text: profile.text,
      });

      setStage("uploading-requirement");
      const requirementDoc = await uploadDocument({
        type: "requirement",
        file: requirement.file,
        text: requirement.text,
      });

      setStage("analyzing");
      const analysis = await runAnalysis({
        profileDocumentId: profileDoc.id,
        requirementDocumentId: requirementDoc.id,
      });

      router.push(`/analysis/${analysis.id}`);
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Something went wrong. Please try again.";
      setError(message);
      setStage("idle");
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-6 pb-32">
      <nav className="flex items-center justify-between py-8">
        <Link href="/" className="font-display text-lg font-semibold tracking-tight">
          Fit Verdict <span className="text-signal-gold">AI</span>
        </Link>
      </nav>

      <div className="mb-10">
        <span className="eyebrow">New analysis</span>
        <h1 className="mt-2 font-display text-3xl font-semibold text-ink">
          Submit your two documents
        </h1>
        <p className="mt-2 max-w-xl text-ink-dim">
          Provide a profile document and a requirement document, as a file or
          pasted text. Both are needed before the analysis can run.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <DocumentInputPanel
          index="Document A"
          label="Profile document"
          hint="Describes background, skills, and experience."
          value={profile}
          onChange={setProfile}
          disabled={isBusy}
        />
        <DocumentInputPanel
          index="Document B"
          label="Requirement document"
          hint="Describes what's needed for the opportunity or use case."
          value={requirement}
          onChange={setRequirement}
          disabled={isBusy}
        />
      </div>

      {error && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-signal-rust/40 bg-signal-rust/10 px-4 py-3 text-sm text-signal-rust">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-10 flex flex-col items-center gap-4">
        <Button size="lg" disabled={!canSubmit || isBusy} onClick={handleSubmit}>
          {isBusy ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {STAGE_LABEL[stage]}
            </>
          ) : (
            <>
              Run analysis
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
        {isBusy && (
          <p className="font-mono text-xs uppercase tracking-wider text-ink-dim">
            This usually takes a few seconds
          </p>
        )}
      </div>
    </main>
  );
}
