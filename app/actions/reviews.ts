"use server";

import { revalidatePath } from "next/cache";
import { getActiveViewerMember } from "@/lib/viewer-session";
import { getProfileSlug } from "@/lib/member-profiles";
import {
  addInstructorReviewToDb,
  markSurveyCompleted,
  markSurveyDismissed,
  type InstructorReview,
} from "@/lib/instructor-reviews";

export async function submitInstructorReviewAction(input: {
  instructorSlug: string;
  instructorName: string;
  studioName: string;
  className: string;
  rating: number;
  comment: string;
  surveyId?: string;
}): Promise<{ ok: boolean; error?: string; review?: InstructorReview }> {
  const rating = Math.round(Number(input.rating));
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    return { ok: false, error: "Please select a rating from 1 to 5 stars." };
  }

  const viewer = await getActiveViewerMember();
  const review: InstructorReview = {
    id: `rev-${crypto.randomUUID()}`,
    instructorSlug: input.instructorSlug.trim().toLowerCase(),
    instructorName: input.instructorName.trim() || "Instructor",
    reviewerName: viewer.first_name,
    reviewerSlug: getProfileSlug(viewer.first_name),
    reviewerAvatarColor: viewer.avatar_color,
    studioName: input.studioName.trim() || "Aarmy",
    className: input.className.trim() || "Studio Class",
    rating,
    comment: input.comment.trim(),
    createdAtLabel: "Just now",
    createdAtIso: new Date().toISOString(),
  };

  await addInstructorReviewToDb(review);

  if (input.surveyId) {
    await markSurveyCompleted(viewer.id, input.surveyId);
  }

  revalidatePath(`/profile/${review.instructorSlug}`);
  revalidatePath("/");

  return { ok: true, review };
}

export async function dismissPostClassSurveyAction(
  surveyId: string
): Promise<{ ok: boolean }> {
  const viewer = await getActiveViewerMember();
  await markSurveyDismissed(viewer.id, surveyId);
  revalidatePath("/");
  return { ok: true };
}
