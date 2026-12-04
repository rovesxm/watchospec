export function getSupabaseUrl(): string | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!url || (!url.startsWith("https://") && !url.startsWith("http://"))) {
    return null;
  }
  return url;
}

export function getSupabasePublishableKey(): string | null {
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  return key && key.length > 0 ? key : null;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabasePublishableKey());
}

export function isServiceRoleConfigured(): boolean {
  return (
    isSupabaseConfigured() &&
    Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY?.trim())
  );
}

export function isGoogleAuthConfigured(): boolean {
  return (
    isSupabaseConfigured() &&
    process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === "true"
  );
}

export function isRazorpayConfigured(): boolean {
  return Boolean(
    process.env.RAZORPAY_KEY_ID?.trim() &&
      process.env.RAZORPAY_KEY_SECRET?.trim()
  );
}

export function isAnalyticsConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim());
}

export function getOwnerEmail(): string {
  return (process.env.OWNER_EMAIL || "somkhandai09@gmail.com")
    .trim()
    .toLowerCase();
}

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
    /\/+$/,
    ""
  );
}

export interface IntegrationStatus {
  supabase: boolean;
  serviceRole: boolean;
  googleAuth: boolean;
  razorpay: boolean;
  analytics: boolean;
}

export function getIntegrationStatus(): IntegrationStatus {
  return {
    supabase: isSupabaseConfigured(),
    serviceRole: isServiceRoleConfigured(),
    googleAuth: isGoogleAuthConfigured(),
    razorpay: isRazorpayConfigured(),
    analytics: isAnalyticsConfigured(),
  };
}
