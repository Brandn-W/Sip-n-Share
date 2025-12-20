"use client";

import { useState, useMemo, useCallback } from "react";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar, SearchBar, Feed } from "@/components/feed";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { useFeedQuery } from "@/hooks/use-feed-query";
import { useIntersectionObserver } from "@/hooks/use-intersection-observer";
import { Loader2 } from "lucide-react";

const ROOT_MARGIN = "200px";
const THRESHOLD = 0;
const ROOT = null;
const PAGINATION_LIMIT = 2;

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  useRequireAuth();

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, isError, error } =
    useFeedQuery(searchQuery, PAGINATION_LIMIT);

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

  const handlePostLike = (postId: string) => {
    console.log("Liked post:", postId);
  };

  const handlePostComment = (postId: string) => {
    console.log("Opened comments for post:", postId);
  };

  const handleCommentLike = (commentId: string) => {
    console.log("Liked comment:", commentId);
  };

  const handleCommentReply = (commentId: string) => {
    console.log("Replying to comment:", commentId);
  };

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        {/* Header with search bar */}
        <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background px-4">
          <SidebarTrigger />
          <SearchBar
            placeholder="Search posts..."
            value={searchQuery}
            onChange={setSearchQuery}
            className="flex-1"
          />
        </header>

        {/* Main content - Feed */}
        <main className="flex-1 overflow-auto p-4">
          <div className="mx-auto max-w-2xl">
            <h1 className="mb-6 text-2xl font-bold">Your Feed</h1>

            {/* Loading state */}
            {isLoading && (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            )}

            {/* Error state */}
            {isError && (
              <div className="rounded-lg border border-destructive bg-destructive/10 p-4">
                <p className="text-sm text-destructive">
                  Error loading feed: {error?.message || "Unknown error"}
                </p>
              </div>
            )}

            {/* Feed content */}
            {!isLoading && !isError && (
              <>
                <Feed
                  posts={posts}
                  onPostLike={handlePostLike}
                  onPostComment={handlePostComment}
                  onCommentLike={handleCommentLike}
                  onCommentReply={handleCommentReply}
                />

                {/* No results */}
                {posts.length === 0 && (
                  <div className="py-12 text-center text-muted-foreground">
                    <p>No posts found matching your search.</p>
                  </div>
                )}

                {/* Infinite scroll sentinel and loading indicator */}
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

                {/* End of feed message */}
                {!hasNextPage && posts.length > 0 && (
                  <div className="mt-6 py-4 text-center text-sm text-muted-foreground">
                    You have reached the end of your feed
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
