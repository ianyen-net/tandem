"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Sparkles, Star, X } from "lucide-react";
import { StudioLogo } from "@/components/studio-logo";
import {
  dismissPostClassSurveyAction,
  submitInstructorReviewAction,
} from "@/app/actions/reviews";
import type { PendingPostClassSurvey } from "@/lib/instructor-reviews";

const STAR_LABELS = ["", "Needs work", "Okay", "Good", "Great", "Unreal!"];

export function PostClassSurveyPrompt({
  survey,
}: {
  survey: PendingPostClassSurvey | null;
}) {
  const [visible, setVisible] = useState(Boolean(survey));
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isPending, startTransition] = useTransition();

  if (!survey || !visible) return null;

  const activeSurvey = survey;
  const displayRating = hoverRating || rating;

  function handleDismiss() {
    setVisible(false);
    startTransition(async () => {
      await dismissPostClassSurveyAction(activeSurvey.surveyId);
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (rating < 1) {
      setError("Please tap a star from 1 to 5.");
      return;
    }

    startTransition(async () => {
      const res = await submitInstructorReviewAction({
        instructorSlug: activeSurvey.instructorSlug,
        instructorName: activeSurvey.instructorName,
        studioName: activeSurvey.studioName,
        className: activeSurvey.className,
        rating,
        comment: feedback,
        surveyId: activeSurvey.surveyId,
      });
      if (!res.ok) {
        setError(res.error ?? "Could not submit your feedback.");
        return;
      }
      setSubmitted(true);
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-class-survey-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-4"
    >
      <div className="w-full max-w-md rounded-[32px] bg-surface-bright p-6 shadow-2xl space-y-4">
        {submitted ? (
          <div className="text-center space-y-4 py-2">
            <div className="mx-auto h-12 w-12 rounded-full bg-green-container text-on-green-container inline-flex items-center justify-center">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h2
                id="post-class-survey-title"
                className="font-display text-xl font-extrabold text-on-surface"
              >
                Thanks for the feedback!
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Your {rating}-star review for{" "}
                <strong>{activeSurvey.instructorName}</strong> is now live on
                their profile.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link
                href={`/profile/${activeSurvey.instructorSlug}`}
                onClick={() => setVisible(false)}
                className="min-h-11 rounded-full bg-surface-low hover:bg-surface-container px-4 py-2 text-xs font-bold text-on-surface inline-flex items-center justify-center transition"
              >
                View Profile
              </Link>
              <button
                type="button"
                onClick={() => setVisible(false)}
                className="min-h-11 rounded-full bg-primary hover:bg-primary-hover px-4 py-2 text-xs font-bold text-on-primary transition cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1 rounded-full bg-primary-container px-2.5 py-0.5 text-[11px] font-bold text-on-primary-container">
                  <Sparkles className="h-3 w-3" />
                  <span>Quick Class Check-In</span>
                </span>
                <h2
                  id="post-class-survey-title"
                  className="font-display text-2xl font-extrabold text-on-surface"
                >
                  How was your class?
                </h2>
              </div>

              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Close survey"
                className="h-9 w-9 shrink-0 rounded-full bg-surface-low text-on-surface-variant hover:bg-surface-container inline-flex items-center justify-center transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Completed Class Summary */}
            <div className="rounded-2xl bg-midnight text-white px-4 py-3 flex items-center gap-3">
              <StudioLogo studioName={activeSurvey.studioName} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold truncate">
                  {activeSurvey.studioName} · {activeSurvey.className}
                </p>
                <p className="text-[11px] text-periwinkle truncate">
                  with{" "}
                  <Link
                    href={`/profile/${activeSurvey.instructorSlug}`}
                    className="text-orchid font-semibold hover:underline"
                  >
                    {activeSurvey.instructorName}
                  </Link>{" "}
                  · {activeSurvey.classTimeLabel}
                </p>
              </div>
            </div>

            {/* 5-Star Rating Scale */}
            <div className="rounded-2xl bg-surface-low px-4 py-3.5 space-y-2 text-center">
              <div className="flex items-center justify-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => {
                  const active = star <= displayRating;
                  return (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} out of 5 stars`}
                      className="p-1 transition-transform hover:scale-110 cursor-pointer"
                    >
                      <Star
                        className={`h-8 w-8 transition ${
                          active
                            ? "fill-[#F59E0B] text-[#F59E0B]"
                            : "text-outline"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
              <p className="text-xs font-bold text-primary min-h-4">
                {displayRating > 0
                  ? `${displayRating} / 5 — ${STAR_LABELS[displayRating]}`
                  : "Tap to rate your instructor"}
              </p>
            </div>

            {/* Quick Open Text Feedback */}
            <div className="space-y-1">
              <label
                htmlFor="survey-feedback"
                className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant"
              >
                Quick Feedback (Optional)
              </label>
              <textarea
                id="survey-feedback"
                rows={3}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="What stood out? Playlist, energy, cues, studio vibe..."
                className="w-full rounded-2xl bg-surface-low px-3.5 py-2.5 text-xs text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-primary/25 resize-none"
              />
            </div>

            {error && (
              <p className="rounded-2xl bg-error-container px-3.5 py-2 text-xs font-medium text-on-error-container">
                {error}
              </p>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDismiss}
                className="min-h-11 rounded-full bg-surface-low hover:bg-surface-container px-4 py-2 text-xs font-semibold text-on-surface-variant transition cursor-pointer"
              >
                Not now
              </button>
              <button
                type="submit"
                disabled={isPending || rating < 1}
                className="min-h-11 flex-1 rounded-full bg-primary hover:bg-primary-hover px-5 py-2 text-xs font-bold text-on-primary disabled:opacity-45 inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <span>Submit Feedback</span>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
