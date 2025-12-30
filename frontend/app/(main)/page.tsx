"use client";

import { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { SearchBar, Feed } from "@/components/feed";
import { useIntersectionObserver } from "@/hooks/use-intersection-observer";
import { Loader2 } from "lucide-react";
import { fetchFeedPosts } from "@/lib/api/feed";
import { queryKeys } from "@/providers/react-query-provider";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { useAtomValue } from "jotai";
import { authAtom } from "@/atoms/auth";

const ROOT_MARGIN = "200px";
const THRESHOLD = 0;
const ROOT = null;
const PAGINATION_LIMIT = 2;

export default function Home() {
  useRequireAuth();
  const auth = useAtomValue(authAtom);
  const [searchQuery, setSearchQuery] = useState("");

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, isError, error } =
    useInfiniteQuery({
      queryKey: queryKeys.feed.list(PAGINATION_LIMIT, searchQuery, "following"),
      queryFn: ({ pageParam }) =>
        fetchFeedPosts({
          cursor: pageParam,
          limit: PAGINATION_LIMIT,
          searchQuery,
          username: auth?.username || "",
          feedType: "following",
        }),
      initialPageParam: 0,
      getNextPageParam: (lastPage) => lastPage.nextCursor,
    });

  const posts = useMemo(() => {
    return data?.pages.flatMap((page) => page.posts) ?? [];
  }, [data]);

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const sentinelRef = useIntersectionObserver(handleLoadMore, {
    threshold: THRESHOLD,
    rootMargin: ROOT_MARGIN,
    root: ROOT,
    enabled: hasNextPage && !isFetchingNextPage,
  });

  return (
    <>
      <div className="flex h-14 items-center gap-4 px-4">
        <SearchBar
          placeholder="Search posts..."
          value={searchQuery}
          onChange={setSearchQuery}
          className="flex-1"
        />
      </div>

      <main className="flex-1 overflow-auto p-4">
        <div className="mx-auto max-w-2xl">
          <h1 className="mb-6 text-2xl font-bold">Your Feed</h1>

          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          )}

          {isError && (
            <div className="rounded-lg border border-destructive bg-destructive/10 p-4">
              <p className="text-sm text-destructive">
                Error loading feed: {error?.message || "Unknown error"}
              </p>
            </div>
          )}

          {!isLoading && !isError && (
            <>
              <Feed posts={posts} />

              {posts.length === 0 && !searchQuery && (
                <div className="py-12 text-center text-muted-foreground">
                  <p>Follow users to see their posts</p>
                  <p className="mt-2 text-sm">
                    Discover users in{" "}
                    <Link href="/explore" className="text-primary hover:underline">
                      Explore
                    </Link>
                  </p>
                </div>
              )}

              {posts.length === 0 && searchQuery && (
                <div className="py-12 text-center text-muted-foreground">
                  <p>No posts found matching your search.</p>
                </div>
              )}

              {hasNextPage && (
                <div ref={sentinelRef} className="mt-6 flex justify-center py-4">
                  {isFetchingNextPage && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span className="text-sm">Loading more posts...</span>
                    </div>
                  )}
                </div>
              )}

              {!hasNextPage && posts.length > 0 && (
                <div className="mt-6 py-4 text-center text-sm text-muted-foreground">
                  You have reached the end of your feed
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}
