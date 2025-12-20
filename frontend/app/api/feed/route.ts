import { NextRequest, NextResponse } from "next/server";
import { mockFeedDb } from "@/lib/mock/feed-db";
import type { PostData } from "@/types/social-feed";
import { getTranslatedText } from "@/lib/utils";

export interface FeedResponse {
  posts: PostData[];
  nextCursor: number | null;
  hasMore: boolean;
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const cursor = parseInt(searchParams.get("cursor") || "0", 10);
    const limit = parseInt(searchParams.get("limit") || "10", 10);
    const searchQuery = searchParams.get("search") || "";

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    let dbPosts = mockFeedDb;
    if (searchQuery) {
      dbPosts = dbPosts.filter((post) => {
        const title = getTranslatedText(post.title);
        const content = getTranslatedText(post.texts);
        const username = post.username;
        const searchLower = searchQuery.toLowerCase();
        return (
          title.toLowerCase().includes(searchLower) ||
          content.toLowerCase().includes(searchLower) ||
          username.toLowerCase().includes(searchLower)
        );
      });
    }

    const posts = dbPosts.slice(cursor, cursor + limit);
    const hasMore = cursor + limit < dbPosts.length;
    const nextCursor = hasMore ? cursor + limit : null;

    return NextResponse.json({
      posts,
      nextCursor,
      hasMore,
    });
  } catch (error) {
    console.error("Error fetching feed:", error);
    return NextResponse.json({ error: "Failed to fetch feed" }, { status: 500 });
  }
}
