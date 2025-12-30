import { BACKEND_URL } from "@/config";
import type { PostData } from "@/types/social-feed";

export interface BookmarkToggleResponse {
  result: boolean;
  msg: string;
  bookmarked: boolean;
}

export interface BookmarksResponse {
  result: boolean;
  msg: string;
  body: PostData[];
}

export async function toggleBookmark(
  postId: string,
  username: string
): Promise<BookmarkToggleResponse> {
  console.log("[Bookmark] Toggling bookmark:", {
    postId,
    username,
    url: `${BACKEND_URL}/post/bookmark`,
  });

  const response = await fetch(`${BACKEND_URL}/post/bookmark`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ postId, username }),
  });

  console.log("[Bookmark] Response status:", response.status, response.statusText);

  if (!response.ok) {
    const errorText = await response.text();
    console.error("[Bookmark] Error response:", errorText);
    throw new Error(`Failed to toggle bookmark: ${response.statusText}`);
  }

  const data = await response.json();
  console.log("[Bookmark] Success response:", data);
  return data;
}

export async function fetchBookmarks(username: string): Promise<PostData[]> {
  const response = await fetch(
    `${BACKEND_URL}/api/bookmarks?username=${encodeURIComponent(username)}`,
    {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch bookmarks: ${response.statusText}`);
  }

  const data: BookmarksResponse = await response.json();
  // Set isBookmarked to true for all posts since they're from the bookmarks page
  return (data.body || []).map(post => ({ ...post, isBookmarked: true }));
}
