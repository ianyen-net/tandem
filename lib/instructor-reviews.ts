import "server-only";
import { loadPersistedState, savePersistedState } from "@/lib/cloudflare-db";
import type { AvatarColor } from "@/lib/types/database";

export interface InstructorReview {
  id: string;
  instructorSlug: string;
  instructorName: string;
  reviewerName: string;
  reviewerSlug: string;
  reviewerAvatarColor: AvatarColor;
  studioName: string;
  className: string;
  rating: number; // 1..5
  comment: string;
  createdAtLabel: string;
  createdAtIso: string;
}

export interface PendingPostClassSurvey {
  surveyId: string;
  instructorSlug: string;
  instructorName: string;
  studioName: string;
  className: string;
  classTimeLabel: string;
}

const SEEDED_REVIEWS: InstructorReview[] = [
  {
    id: "rev-akin-1",
    instructorSlug: "coach-akin",
    instructorName: "Coach Akin",
    reviewerName: "Mario",
    reviewerSlug: "mario",
    reviewerAvatarColor: "eucalyptus",
    studioName: "Aarmy",
    className: "Cycle (NoHo)",
    rating: 5,
    comment:
      "Unmatched energy from the first sprint to the final climb. Playlist transitions were seamless and he checks everyone's form.",
    createdAtLabel: "Yesterday",
    createdAtIso: "2026-12-02T16:00:00Z",
  },
  {
    id: "rev-akin-2",
    instructorSlug: "coach-akin",
    instructorName: "Coach Akin",
    reviewerName: "Nick",
    reviewerSlug: "nick",
    reviewerAvatarColor: "espresso",
    studioName: "Aarmy",
    className: "Bootcamp (NoHo)",
    rating: 5,
    comment:
      "Hardest 45 minutes of my week in the best way. Super motivating cues without ever feeling chaotic.",
    createdAtLabel: "3 days ago",
    createdAtIso: "2026-11-30T15:30:00Z",
  },
  {
    id: "rev-akin-3",
    instructorSlug: "coach-akin",
    instructorName: "Coach Akin",
    reviewerName: "Christine",
    reviewerSlug: "christine",
    reviewerAvatarColor: "sand",
    studioName: "Aarmy",
    className: "Cycle (NoHo)",
    rating: 4,
    comment:
      "Loved the hip-hop/house mix and cadence drills. Definitely bring extra water for the back-to-back climbs!",
    createdAtLabel: "5 days ago",
    createdAtIso: "2026-11-28T14:00:00Z",
  },
  {
    id: "rev-lauren-1",
    instructorSlug: "coach-lauren",
    instructorName: "Coach Lauren",
    reviewerName: "Jina",
    reviewerSlug: "jina",
    reviewerAvatarColor: "plum",
    studioName: "[solidcore]",
    className: "Signature50: Full Body",
    rating: 5,
    comment:
      "Best form adjustments in SoHo. Her slow oblique sequence had the whole room shaking and the throwback playlist kept us going.",
    createdAtLabel: "Yesterday",
    createdAtIso: "2026-12-02T18:15:00Z",
  },
  {
    id: "rev-lauren-2",
    instructorSlug: "coach-lauren",
    instructorName: "Coach Lauren",
    reviewerName: "Grace",
    reviewerSlug: "grace",
    reviewerAvatarColor: "sage",
    studioName: "[solidcore]",
    className: "Focus50: Core + Obliques",
    rating: 5,
    comment:
      "Clear spring-load cues so you never lose time transitioning. Left feeling super strong.",
    createdAtLabel: "4 days ago",
    createdAtIso: "2026-11-29T19:00:00Z",
  },
];

const REVIEWS_STORE_KEY = "instructor_reviews_v1";

export async function getAllInstructorReviews(): Promise<InstructorReview[]> {
  const custom =
    (await loadPersistedState<InstructorReview[]>(REVIEWS_STORE_KEY)) ?? [];
  return [...custom, ...SEEDED_REVIEWS];
}

export async function getInstructorReviews(instructorSlug: string): Promise<{
  reviews: InstructorReview[];
  averageRating: number;
  totalCount: number;
}> {
  const normalized = instructorSlug.trim().toLowerCase();
  const all = await getAllInstructorReviews();
  const reviews = all.filter(
    (r) => r.instructorSlug.trim().toLowerCase() === normalized
  );
  const totalCount = reviews.length;
  const averageRating =
    totalCount > 0
      ? Number(
          (
            reviews.reduce((sum, r) => sum + r.rating, 0) / totalCount
          ).toFixed(1)
        )
      : 0;
  return { reviews, averageRating, totalCount };
}

export async function addInstructorReviewToDb(
  review: InstructorReview
): Promise<InstructorReview[]> {
  const existing =
    (await loadPersistedState<InstructorReview[]>(REVIEWS_STORE_KEY)) ?? [];
  const next = [review, ...existing].slice(0, 300);
  await savePersistedState(REVIEWS_STORE_KEY, next);
  return next;
}

export async function getPendingPostClassSurvey(
  viewerId: string
): Promise<PendingPostClassSurvey | null> {
  const completedIds =
    (await loadPersistedState<string[]>(`surveys_done:${viewerId}`)) ?? [];
  const dismissedIds =
    (await loadPersistedState<string[]>(`surveys_dismissed:${viewerId}`)) ?? [];

  const doneSet = new Set([...completedIds, ...dismissedIds]);

  const recentClass: PendingPostClassSurvey = {
    surveyId: "survey-aarmy-cycle-coach-akin-20261203",
    instructorSlug: "coach-akin",
    instructorName: "Coach Akin",
    studioName: "Aarmy",
    className: "Cycle (NoHo)",
    classTimeLabel: "Today • 9:30 AM",
  };

  if (doneSet.has(recentClass.surveyId)) {
    return null;
  }
  return recentClass;
}

export async function markSurveyCompleted(
  viewerId: string,
  surveyId: string
): Promise<void> {
  const existing =
    (await loadPersistedState<string[]>(`surveys_done:${viewerId}`)) ?? [];
  if (!existing.includes(surveyId)) {
    await savePersistedState(`surveys_done:${viewerId}`, [
      ...existing,
      surveyId,
    ]);
  }
}

export async function markSurveyDismissed(
  viewerId: string,
  surveyId: string
): Promise<void> {
  const existing =
    (await loadPersistedState<string[]>(`surveys_dismissed:${viewerId}`)) ?? [];
  if (!existing.includes(surveyId)) {
    await savePersistedState(`surveys_dismissed:${viewerId}`, [
      ...existing,
      surveyId,
    ]);
  }
}
