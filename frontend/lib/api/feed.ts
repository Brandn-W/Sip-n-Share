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
}

export async function fetchFeedPosts({
  cursor = 0,
  limit = 10,
  searchQuery = "",
}: FeedParams = {}): Promise<FeedResponse> {
  // Build query parameters
  const params = new URLSearchParams();
  params.append("cursor", cursor.toString());
  params.append("limit", limit.toString());
  if (searchQuery) {
    params.append("search", searchQuery);
  }

  // Make HTTP request to Next.js API route
  const response = await fetch(`/api/feed?${params.toString()}`, {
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
