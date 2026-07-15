"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "@uploadthing/react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FileImage,
  FileText,
  GitBranch,
  Loader2,
  UploadCloud,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useUploadThing } from "@/lib/uploadthing";
import { cn } from "@/lib/utils";

type Mode = "file" | "mermaid";

const MERMAID_PLACEHOLDER = `flowchart LR
  Client --> LB[Load Balancer]
  LB --> API[API Server]
  API --> DB[(PostgreSQL)]
  API --> Cache[(Redis)]
`;

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function createReview(payload: unknown): Promise<string> {
  const res = await fetch("/api/reviews", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as {
      error?: string;
    } | null;
    throw new Error(data?.error ?? "Failed to create review");
  }
  const { id } = (await res.json()) as { id: string };
  return id;
}

export function UploadForm() {
  const router = useRouter();
  const [mode, setMode] = React.useState<Mode>("file");
  const [file, setFile] = React.useState<File | null>(null);
  const [title, setTitle] = React.useState("");
  const [mermaid, setMermaid] = React.useState("");
  const [progress, setProgress] = React.useState(0);
  const [submitting, setSubmitting] = React.useState(false);

  const { startUpload, isUploading } = useUploadThing("diagramUploader", {
    onUploadProgress: setProgress,
  });

  const onDrop = React.useCallback((accepted: File[]) => {
    const f = accepted[0];
    if (f) setFile(f);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/png": [".png"],
      "image/jpeg": [".jpg", ".jpeg"],
      "application/pdf": [".pdf"],
    },
    maxFiles: 1,
    disabled: submitting,
  });

  async function submitFile() {
    if (!file || submitting) return;
    setSubmitting(true);
    setProgress(0);
    try {
      const res = await startUpload([file]);
      const uploaded = res?.[0];
      if (!uploaded) throw new Error("Upload failed — please try again");

      const sourceType =
        file.type === "application/pdf"
          ? "PDF"
          : file.type === "image/png"
            ? "PNG"
            : "JPG";

      const id = await createReview({
        kind: "file",
        title: title.trim() || file.name.replace(/\.[^.]+$/, ""),
        sourceType,
        fileUrl: uploaded.ufsUrl,
        fileKey: uploaded.key,
        fileName: file.name,
      });

      toast.success("Diagram uploaded", {
        description: "Your review has been created.",
      });
      router.push(`/dashboard/reviews/${id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
      setSubmitting(false);
    }
  }

  async function submitMermaid() {
    if (submitting) return;
    if (mermaid.trim().length < 10) {
      toast.error("Please paste a valid Mermaid diagram");
      return;
    }
    setSubmitting(true);
    try {
      const id = await createReview({
        kind: "mermaid",
        title: title.trim() || "Mermaid architecture",
        source: mermaid.trim(),
      });
      toast.success("Diagram received", {
        description: "Your review has been created.",
      });
      router.push(`/dashboard/reviews/${id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <CardContent className="p-6">
        {/* Mode switch */}
        <div className="mb-6 grid grid-cols-2 gap-1 rounded-lg bg-secondary p-1">
          {(
            [
              { id: "file", label: "Upload file", icon: FileImage },
              { id: "mermaid", label: "Mermaid text", icon: GitBranch },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              disabled={submitting}
              className={cn(
                "flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-all cursor-pointer",
                mode === m.id
                  ? "bg-background shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <m.icon className="size-4" />
              {m.label}
            </button>
          ))}
        </div>

        <div className="mb-4">
          <label htmlFor="title" className="mb-1.5 block text-sm font-medium">
            Title <span className="text-muted-foreground">(optional)</span>
          </label>
          <Input
            id="title"
            placeholder="e.g. Payments platform v2"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={120}
            disabled={submitting}
          />
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {mode === "file" ? (
            <motion.div
              key="file"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              {!file ? (
                <div
                  {...getRootProps()}
                  className={cn(
                    "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-14 text-center transition-colors",
                    isDragActive
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50 hover:bg-accent/40"
                  )}
                >
                  <input {...getInputProps()} />
                  <motion.span
                    animate={isDragActive ? { scale: 1.1, y: -4 } : { scale: 1, y: 0 }}
                    className="mb-4 flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary"
                  >
                    <UploadCloud className="size-6" />
                  </motion.span>
                  <p className="font-medium">
                    {isDragActive
                      ? "Drop it here"
                      : "Drag & drop your diagram"}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    or click to browse — PNG, JPG up to 8MB · PDF up to 16MB
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border p-4">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      {file.type === "application/pdf" ? (
                        <FileText className="size-5" />
                      ) : (
                        <FileImage className="size-5" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{file.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatBytes(file.size)}
                      </p>
                    </div>
                    {!submitting && (
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Remove file"
                        onClick={() => setFile(null)}
                      >
                        <X className="size-4" />
                      </Button>
                    )}
                  </div>
                  {isUploading && (
                    <div className="mt-4">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                        <motion.div
                          className="h-full rounded-full bg-primary"
                          animate={{ width: `${progress}%` }}
                          transition={{ ease: "easeOut" }}
                        />
                      </div>
                      <p className="mt-1.5 text-xs text-muted-foreground">
                        Uploading… {progress}%
                      </p>
                    </div>
                  )}
                </div>
              )}

              <Button
                className="mt-5 w-full"
                size="lg"
                disabled={!file || submitting}
                onClick={submitFile}
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    {isUploading ? "Uploading…" : "Creating review…"}
                  </>
                ) : (
                  "Start review"
                )}
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="mermaid"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              <label htmlFor="mermaid" className="mb-1.5 block text-sm font-medium">
                Mermaid source
              </label>
              <Textarea
                id="mermaid"
                value={mermaid}
                onChange={(e) => setMermaid(e.target.value)}
                placeholder={MERMAID_PLACEHOLDER}
                rows={12}
                className="font-mono text-xs leading-relaxed"
                disabled={submitting}
              />
              <Button
                className="mt-5 w-full"
                size="lg"
                disabled={mermaid.trim().length === 0 || submitting}
                onClick={submitMermaid}
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Creating review…
                  </>
                ) : (
                  "Start review"
                )}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
