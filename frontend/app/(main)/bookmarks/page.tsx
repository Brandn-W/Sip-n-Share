"use client";

import { Feed } from "@/components/feed";
import { Loader2 } from "lucide-react";
import { fetchBookmarks } from "@/lib/api/bookmarks";
import { queryKeys } from "@/providers/react-query-provider";
import { useQuery } from "@tanstack/react-query";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { useAtomValue } from "jotai";
import { authAtom } from "@/atoms/auth";

export default function BookmarksPage() {
  useRequireAuth();
  const auth = useAtomValue(authAtom);
  const username = auth?.username || "";

  const { data: posts, isLoading, isError, error } = useQuery({
    queryKey: queryKeys.bookmarks.list(username),
    queryFn: () => fetchBookmarks(username),
    enabled: !!username,
  });

  return (
    <>
      <div className="flex h-14 items-center gap-4 px-4 border-b">
        <h2 className="text-lg font-semibold">Bookmarks</h2>
      </div>

      <main className="flex-1 overflow-auto p-4">
        <div className="mx-auto max-w-2xl">
          <h1 className="mb-6 text-2xl font-bold">Your Bookmarked Posts</h1>

          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          )}

          {isError && (
            <div className="rounded-lg border border-destructive bg-destructive/10 p-4">
              <p className="text-sm text-destructive">
                Error: {error?.message || "Failed to load bookmarks"}
              </p>
            </div>
          )}

          {!isLoading && !isError && (
            <>
              <Feed posts={posts || []} />

              {(!posts || posts.length === 0) && (
                <div className="py-12 text-center text-muted-foreground">
                  <p>You haven&apos;t bookmarked any posts yet.</p>
                  <p className="mt-2 text-sm">
                    Bookmark posts from your feed to see them here.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}
