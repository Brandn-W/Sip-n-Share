"use client";

import { useParams } from "next/navigation";
import { useAtomValue } from "jotai";
import { authAtom } from "@/atoms/auth";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/providers/react-query-provider";
import { getUserProfile, getUserStats } from "@/lib/api/profile";
import { getUserPosts } from "@/lib/api/posts";
import { fetchBookmarks } from "@/lib/api/bookmarks";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { Loader2 } from "lucide-react";
import { ProfileHeader } from "@/components/profile/profile-header";
import { ProfileTabs } from "@/components/profile/profile-tabs";
import { Separator } from "@/components/ui/separator";

export default function ProfilePage() {
  useRequireAuth();
  const params = useParams();
  const username = params.username as string;
  const auth = useAtomValue(authAtom);
  const isOwnProfile = auth?.username === username;

  const {
    data: profile,
    isLoading: profileLoading,
    isError: profileError,
  } = useQuery({
    queryKey: queryKeys.profile.detail(username),
    queryFn: () => getUserProfile(username),
    enabled: !!username,
  });

  const {
    data: stats,
    isLoading: statsLoading,
  } = useQuery({
    queryKey: queryKeys.profile.stats(username),
    queryFn: () => getUserStats(username),
    enabled: !!username,
  });

  const {
    data: posts,
    isLoading: postsLoading,
  } = useQuery({
    queryKey: queryKeys.posts.byUsername(username),
    queryFn: () => getUserPosts(username, auth?.username),
    enabled: !!username && !!auth?.username,
  });

  const {
    data: bookmarks,
    isLoading: bookmarksLoading,
  } = useQuery({
    queryKey: queryKeys.bookmarks.list(username),
    queryFn: () => fetchBookmarks(username),
    enabled: isOwnProfile && !!username,
  });

  if (profileLoading || statsLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (profileError || !profile) {
    return (
      <div className="rounded-lg border border-destructive bg-destructive/10 p-4 m-4">
        <p className="text-sm text-destructive">
          Error: User not found
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="flex h-14 items-center gap-4 px-4 border-b">
        <h2 className="text-lg font-semibold">{profile.displayName}</h2>
      </div>

      <main className="flex-1 overflow-auto p-4">
        <div className="mx-auto max-w-2xl">
          <ProfileHeader
            profile={profile}
            stats={stats}
            isOwnProfile={isOwnProfile}
            viewerUsername={auth?.username || ""}
          />

          <Separator className="my-6" />

          <ProfileTabs
            username={username}
            posts={posts || []}
            bookmarks={bookmarks || []}
            isOwnProfile={isOwnProfile}
            postsLoading={postsLoading}
            bookmarksLoading={bookmarksLoading}
          />
        </div>
      </main>
    </>
  );
}
