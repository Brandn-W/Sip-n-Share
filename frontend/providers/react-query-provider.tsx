"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { makeQueryClient } from "@/lib/react-query";
import { useState } from "react";

export function ReactQueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => makeQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {process.env.NODE_ENV === "development" && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
}

export const queryKeys = {
  feed: {
    all: ["feed"] as const,
    list: (limit: number, searchQuery: string) =>
      [...queryKeys.feed.all, limit, searchQuery] as const,
  },
  bookmarks: {
    all: ["bookmarks"] as const,
    list: (username: string) => [...queryKeys.bookmarks.all, username] as const,
  },
};
