"use client";

import { useState } from "react";
import { Feed } from "@/components/feed";
import { PostData } from "@/types/social-feed";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProfileTabsProps {
  username: string;
  posts: PostData[];
  bookmarks: PostData[];
  isOwnProfile: boolean;
  postsLoading: boolean;
  bookmarksLoading: boolean;
}

type TabType = "posts" | "bookmarks";

export function ProfileTabs({
  username,
  posts,
  bookmarks,
  isOwnProfile,
  postsLoading,
  bookmarksLoading,
}: ProfileTabsProps) {
  const [activeTab, setActiveTab] = useState<TabType>("posts");

  const tabs = [
    { id: "posts" as TabType, label: "Posts", count: posts.length },
    ...(isOwnProfile
      ? [{ id: "bookmarks" as TabType, label: "Bookmarks", count: bookmarks.length }]
      : []),
  ];

  return (
    <div>
      {/* Tab navigation */}
      <div className="border-b">
        <div className="flex gap-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "pb-3 px-1 text-sm font-medium border-b-2 transition-colors",
                activeTab === tab.id
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
              <span className="ml-2 text-xs">({tab.count})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="mt-6">
        {activeTab === "posts" && (
          <>
            {postsLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : posts.length > 0 ? (
              <Feed posts={posts} />
            ) : (
              <div className="py-12 text-center text-muted-foreground">
                <p>No posts yet.</p>
              </div>
            )}
          </>
        )}

        {activeTab === "bookmarks" && isOwnProfile && (
          <>
            {bookmarksLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : bookmarks.length > 0 ? (
              <Feed posts={bookmarks} />
            ) : (
              <div className="py-12 text-center text-muted-foreground">
                <p>No bookmarks yet.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
