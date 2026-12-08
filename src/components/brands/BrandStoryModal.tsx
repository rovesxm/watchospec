"use client";

import * as React from "react";
import Link from "next/link";
import {
  BookOpen,
  Calendar,
  Compass,
  ExternalLink,
  MapPin,
  Scale,
  Sparkles,
  X,
} from "lucide-react";
import { Badge, Button, ButtonLink } from "@/components/ui";
import type { BrandStoryEntry } from "@/data/brandStories";

export function BrandStoryModal({
  story,
  open,
  onClose,
}: {
  story: BrandStoryEntry | null;
  open: boolean;
  onClose: () => void;
}) {
  React.useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [open, onClose]);

  if (!open || !story) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="brand-story-modal-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-6 py-5 text-[var(--text-primary)]">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3" strokeWidth={1.5} /> {story.country}
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Calendar className="h-3 w-3" strokeWidth={1.5} /> Est. {story.foundingYear}
              </span>
              {story.founder && (
                <>
                  <span>·</span>
                  <span>Founder: {story.founder}</span>
                </>
              )}
            </div>
            <h2
              id="brand-story-modal-title"
              className="text-2xl font-semibold tracking-tight sm:text-3xl text-[var(--text-primary)]"
            >
              {story.name} Heritage Story
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {story.specialty ?? story.tagline}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close brand story"
            className="rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1.5 text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-primary)]"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Scrollable Editorial Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6 text-sm">
          {/* Heritage Summary */}
          <div className="space-y-2">
            <p className="editorial-kicker">Origin &amp; Legacy</p>
            <p className="leading-relaxed text-[var(--text-primary)]">
              {story.summary}
            </p>
            <div className="rounded-[5px] border border-[#A8864A]/35 bg-[var(--bg-subtle)]/60 px-4 py-3 text-xs text-[var(--text-secondary)]">
              <span className="font-semibold text-[var(--accent-text)]">
                India Collector Significance:{" "}
              </span>
              {story.indiaConnect}
            </div>
          </div>

          {/* Founding Timeline */}
          <div className="space-y-3">
            <p className="editorial-kicker">Founding Timeline &amp; Milestones</p>
            <div className="space-y-3 border-l-2 border-[#A8864A]/45 pl-4">
              {story.milestones.map((m) => (
                <div key={`${m.year}-${m.title}`} className="relative space-y-0.5">
                  <span className="inline-block rounded bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-text)] tabular-nums">
                    {m.year}
                  </span>
                  <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                    {m.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {m.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Signature Calibres & Innovations */}
          <div className="space-y-2">
            <p className="editorial-kicker">Signature Calibres &amp; Innovations</p>
            <ul className="space-y-1.5">
              {story.signatureInnovations.map((inv) => (
                <li
                  key={inv}
                  className="flex items-start gap-2 text-xs text-[var(--text-primary)]"
                >
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A8864A]" />
                  <span>{inv}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Iconic Models with Compare Links */}
          <div className="space-y-3 border-t border-[var(--border-hairline)] pt-4">
            <div className="flex items-center justify-between">
              <p className="editorial-kicker">Iconic Watch Models</p>
              <Badge variant="brass">{story.iconicModels.length} Legends</Badge>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {story.iconicModels.map((model) => (
                <div
                  key={model.name}
                  className="flex items-center justify-between gap-2 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 p-3"
                >
                  <div className="min-w-0">
                    {model.slug ? (
                      <Link
                        href={`/watches/${model.slug}`}
                        onClick={onClose}
                        className="block truncate text-xs font-semibold text-[var(--text-primary)] hover:underline underline-offset-4"
                      >
                        {model.name}
                      </Link>
                    ) : (
                      <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                        {model.name}
                      </p>
                    )}
                    <p className="truncate text-[11px] text-[var(--text-secondary)]">
                      {model.highlight}
                    </p>
                  </div>
                  <Link
                    href={
                      model.slug
                        ? `/compare?watches=${encodeURIComponent(model.slug)}`
                        : `/compare?qA=${encodeURIComponent(model.compareQuery)}`
                    }
                    onClick={onClose}
                    className="inline-flex shrink-0 items-center gap-1 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1 text-[11px] font-medium text-[var(--accent-text)] transition-colors hover:border-[#A8864A]"
                  >
                    <Scale className="h-3 w-3" /> Compare
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)]/60 px-6 py-3">
          <a
            href={story.officialUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            Official Brand Website <ExternalLink className="h-3 w-3" />
          </a>
          <div className="flex items-center gap-2">
            <ButtonLink
              href={`/brands/${story.slug}`}
              variant="secondary"
              size="sm"
              onClick={onClose}
            >
              <Compass className="h-3.5 w-3.5" /> View {story.name} Watches
            </ButtonLink>
            <Button type="button" variant="primary" size="sm" onClick={onClose}>
              Done
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function BrandStoryTriggerButton({
  story,
  label = "Read Brand Story",
  className = "",
}: {
  story: BrandStoryEntry | null;
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);

  if (!story) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex items-center gap-1.5 rounded-[4px] border border-[#A8864A]/50 bg-[#A8864A]/10 px-2.5 py-1 text-xs font-medium text-[var(--accent-text)] transition-colors hover:bg-[#A8864A]/20 ${className}`}
      >
        <BookOpen className="h-3.5 w-3.5" />
        {label}
      </button>
      <BrandStoryModal story={story} open={open} onClose={() => setOpen(false)} />
    </>
  );
}
