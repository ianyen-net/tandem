import { SignUpClient } from "./signup-client";

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ oauth_error?: string }>;
}) {
  const params = await searchParams;
  return <SignUpClient initialOAuthError={params.oauth_error} />;
}
