"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy, Download, ExternalLink, QrCode, X } from "lucide-react";

export function QrCodeDialog({
  studioName,
  studioSlug,
  joinUrl,
  qrPngDataUrl,
}: {
  studioName: string;
  studioSlug: string;
  joinUrl: string;
  qrPngDataUrl: string;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(joinUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // No-op
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open front-desk QR code"
        title="Front-Desk QR Code"
        className="h-12 w-12 inline-flex items-center justify-center rounded-full border border-outline bg-surface-bright text-primary hover:bg-primary-container transition cursor-pointer"
      >
        <QrCode className="h-5 w-5" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="qr-dialog-title"
        >
          <div className="w-full max-w-sm rounded-t-4xl sm:rounded-4xl bg-surface p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Front-Desk Sign-Up
                </p>
                <h2
                  id="qr-dialog-title"
                  className="font-display text-2xl font-semibold text-on-surface"
                >
                  {studioName} QR Code
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close QR dialog"
                className="h-11 w-11 inline-flex items-center justify-center rounded-full bg-surface-container text-on-surface hover:bg-surface-high cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex justify-center py-2">
              <div className="rounded-3xl bg-surface-bright p-4 shadow-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrPngDataUrl}
                  alt={`QR code for /join/${studioSlug}`}
                  width={200}
                  height={200}
                  className="h-48 w-48 rounded-xl"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs text-on-surface-variant px-1">
              <span className="truncate font-mono">{joinUrl}</span>
              <Link
                href={`/join/${studioSlug}`}
                onClick={() => setOpen(false)}
                className="shrink-0 inline-flex items-center gap-1 font-semibold text-primary hover:underline"
              >
                <span>Preview</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={qrPngDataUrl}
                download={`${studioSlug}-buddy-drop-qr.png`}
                className="min-h-12 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-xs font-semibold text-on-primary hover:bg-primary-hover transition"
              >
                <Download className="h-4 w-4" />
                <span>Download PNG</span>
              </a>

              <button
                type="button"
                onClick={handleCopy}
                className="min-h-12 inline-flex items-center justify-center gap-2 rounded-full bg-surface-low hover:bg-surface-container px-4 py-2.5 text-xs font-semibold text-on-surface transition cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-primary" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
