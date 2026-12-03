import { OnboardingClient } from "./onboarding-client";

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{
    name?: string;
    step?: string;
    oauth_error?: string;
    calendar_synced?: string;
  }>;
}) {
  const params = await searchParams;
  const parsedStep = Number(params.step);
  const initialStep =
    parsedStep >= 1 && parsedStep <= 7
      ? (parsedStep as 1 | 2 | 3 | 4 | 5 | 6 | 7)
      : 1;

  return (
    <OnboardingClient
      initialName={params.name}
      initialStep={initialStep}
      initialOAuthError={params.oauth_error}
      initialCalendarSynced={params.calendar_synced === "1"}
    />
  );
}
