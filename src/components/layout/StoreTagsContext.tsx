"use client";

import * as React from "react";
import {
  getConfiguredAmazonTag,
  getConfiguredFlipkartAffid,
} from "@/lib/domain/affiliates";

interface StoreTagsValue {
  amazonTag: string;
  flipkartId: string;
}

const StoreTagsContext = React.createContext<StoreTagsValue>({
  amazonTag: getConfiguredAmazonTag(),
  flipkartId: getConfiguredFlipkartAffid(),
});

export function StoreTagsProvider({
  amazonTag,
  flipkartId,
  children,
}: {
  amazonTag?: string | null;
  flipkartId?: string | null;
  children: React.ReactNode;
}) {
  const value = React.useMemo(
    () => ({
      amazonTag: getConfiguredAmazonTag(amazonTag),
      flipkartId: getConfiguredFlipkartAffid(flipkartId),
    }),
    [amazonTag, flipkartId]
  );

  return (
    <StoreTagsContext.Provider value={value}>
      {children}
    </StoreTagsContext.Provider>
  );
}

export function useStoreTags(): StoreTagsValue {
  return React.useContext(StoreTagsContext);
}
