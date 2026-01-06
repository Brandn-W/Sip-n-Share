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
    list: (limit: number, searchQuery: string, feedType: string) => [...queryKeys.feed.all, limit, searchQuery, feedType] as const
  },
  posts: {
    all: ["posts"] as const,
    byUsername: (username: string) => [...queryKeys.posts.all, username] as const
  },
  comments: {
    all: ["comments"] as const,
    byPost: (postId: string) => [...queryKeys.comments.all, "post", postId] as const
  },
  bookmarks: {
    all: ["bookmarks"] as const,
    list: (username: string) => [...queryKeys.bookmarks.all, username] as const
  },
  profile: {
    all: ["profile"] as const,
    detail: (username: string) => [...queryKeys.profile.all, username] as const,
    stats: (username: string) => [...queryKeys.profile.all, "stats", username] as const,
    followStatus: (viewerUsername: string, profileUsername: string) => [...queryKeys.profile.all, "followStatus", viewerUsername, profileUsername] as const
  }
};
