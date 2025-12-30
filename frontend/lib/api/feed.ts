import { BACKEND_URL } from "@/config";
import type { PostData } from "@/types/social-feed";

export interface FeedResponse {
  posts: PostData[];
  nextCursor: number | null;
  hasMore: boolean;
}

export interface FeedParams {
  cursor?: number;
  limit?: number;
  searchQuery?: string;
  username?: string;
  feedType?: "following" | "explore";
}

export async function fetchFeedPosts({
  cursor = 0,
  limit = 10,
  searchQuery = "",
  username = "",
  feedType = "explore",
}: FeedParams = {}): Promise<FeedResponse> {
  const params = new URLSearchParams();
  params.append("cursor", cursor.toString());
  params.append("limit", limit.toString());
  if (searchQuery) {
    params.append("search", searchQuery);
  }
  if (username) {
    params.append("username", username);
  }
  if (feedType) {
    params.append("feedType", feedType);
  }

  const response = await fetch(`${BACKEND_URL}/api/feed?${params.toString()}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch feed: ${response.statusText}`);
  }

  const data: FeedResponse = await response.json();
  return data;
}
