"use client";

import * as React from "react";
import { trackOutboundStoreClick } from "@/lib/analytics/umami";

interface TrackedStoreLinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  retailer: string;
  watchSlug?: string;
  brand?: string;
  placement?: string;
}

export function TrackedStoreLink({
  retailer,
  watchSlug,
  brand,
  placement,
  onClick,
  children,
  ...rest
}: TrackedStoreLinkProps) {
  return (
    <a
      {...rest}
      onClick={(event) => {
        trackOutboundStoreClick({ retailer, watchSlug, brand, placement });
        onClick?.(event);
      }}
    >
      {children}
    </a>
  );
}
