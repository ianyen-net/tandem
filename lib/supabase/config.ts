export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ?? "";

  if (!url || !publishableKey) {
    return false;
  }

  if (
    url.includes("your-project-id.supabase.co") ||
    publishableKey === "your-supabase-publishable-key"
  ) {
    return false;
  }

  return url.startsWith("http://") || url.startsWith("https://");
}

export function isSupabaseAdminConfigured(): boolean {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  return (
    isSupabaseConfigured() &&
    Boolean(serviceRoleKey) &&
    serviceRoleKey !== "your-supabase-service-role-key"
  );
}

export function getSiteUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (envUrl) {
    return envUrl.replace(/\/$/, "");
  }
  return "http://localhost:3000";
}
