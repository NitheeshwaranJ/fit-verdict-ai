"use client";

import { useCallback, useRef, useState } from "react";
import { FileText, UploadCloud, X } from "lucide-react";
import { cn } from "@/lib/cn";

export interface DocumentInputValue {
  file?: File;
  text?: string;
}

interface DocumentInputPanelProps {
  label: string;
  hint: string;
  index: string;
  value: DocumentInputValue;
  onChange: (value: DocumentInputValue) => void;
  disabled?: boolean;
}

const ACCEPTED_EXTENSIONS = [".pdf", ".docx", ".txt"];

export function DocumentInputPanel({
  label,
  hint,
  index,
  value,
  onChange,
  disabled,
}: DocumentInputPanelProps) {
  const [mode, setMode] = useState<"file" | "text">("file");
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const acceptFile = useCallback(
    (file: File) => {
      const extension = "." + file.name.split(".").pop()?.toLowerCase();
      if (!ACCEPTED_EXTENSIONS.includes(extension)) {
        onChange({ ...value, file: undefined });
        return;
      }
      onChange({ file, text: undefined });
    },
    [onChange, value]
  );

  return (
    <div className="card p-6">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <span className="eyebrow">{index}</span>
          <h3 className="mt-1 font-display text-lg font-semibold text-ink">{label}</h3>
          <p className="mt-1 text-sm text-ink-dim">{hint}</p>
        </div>
        <div className="flex rounded-lg border border-base-line p-0.5">
          <button
            type="button"
            disabled={disabled}
            onClick={() => setMode("file")}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-mono uppercase tracking-wide transition-colors",
              mode === "file" ? "bg-signal-gold text-base" : "text-ink-dim"
            )}
          >
            File
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => setMode("text")}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-mono uppercase tracking-wide transition-colors",
              mode === "text" ? "bg-signal-gold text-base" : "text-ink-dim"
            )}
          >
            Paste
          </button>
        </div>
      </div>

      {mode === "file" ? (
        value.file ? (
          <div className="flex items-center justify-between rounded-xl border border-base-line bg-base px-4 py-3">
            <div className="flex items-center gap-3 overflow-hidden">
              <FileText className="h-5 w-5 shrink-0 text-signal-gold" />
              <span className="truncate text-sm text-ink">{value.file.name}</span>
            </div>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onChange({ ...value, file: undefined })}
              aria-label="Remove file"
              className="text-ink-dim hover:text-signal-rust"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) acceptFile(file);
            }}
            className={cn(
              "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-10 text-center transition-colors",
              isDragging
                ? "border-signal-gold bg-signal-gold/5"
                : "border-base-line hover:border-ink-dim"
            )}
          >
            <UploadCloud className="h-6 w-6 text-ink-dim" />
            <span className="text-sm text-ink">
              Drop a file, or <span className="text-signal-gold">browse</span>
            </span>
            <span className="font-mono text-xs text-ink-dim">PDF · DOCX · TXT</span>
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPTED_EXTENSIONS.join(",")}
              className="sr-only"
              disabled={disabled}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) acceptFile(file);
              }}
            />
          </label>
        )
      ) : (
        <textarea
          value={value.text ?? ""}
          disabled={disabled}
          onChange={(e) => onChange({ text: e.target.value, file: undefined })}
          placeholder="Paste the document text here..."
          rows={7}
          className="w-full resize-none rounded-xl border border-base-line bg-base px-4 py-3 text-sm text-ink placeholder:text-ink-dim/60 focus:border-signal-gold"
        />
      )}
    </div>
  );
}
