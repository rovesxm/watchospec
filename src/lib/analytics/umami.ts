export interface OutboundStoreClickPayload {
  retailer: string;
  watchSlug?: string;
  brand?: string;
  placement?: string;
}

declare global {
  interface Window {
    umami?: {
      track?: (
        eventName: string,
        eventData?: Record<string, string | number | boolean>
      ) => void;
    };
  }
}

export function trackOutboundStoreClick({
  retailer,
  watchSlug,
  brand,
  placement,
}: OutboundStoreClickPayload): void {
  if (typeof window === "undefined") return;
  try {
    const payload: Record<string, string> = { retailer };
    if (watchSlug) payload.watch_slug = watchSlug;
    if (brand) payload.brand = brand;
    if (placement) payload.placement = placement;
    window.umami?.track?.("outbound_store_click", payload);
  } catch {
    // Analytics should never block navigation
  }
}
