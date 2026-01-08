import { BACKEND_URL } from "@/config";
import type { PostData } from "@/types/social-feed";

/**
 * API service for post management
 */

/**
 * Get all posts for a specific user
 * Backend endpoint: GET /api/posts?username={username}
 */
export async function getUserPosts(username: string, viewerUsername?: string): Promise<PostData[]> {
  const params = new URLSearchParams({ username });
  if (viewerUsername) {
    params.append("viewerUsername", viewerUsername);
  }

  const response = await fetch(`${BACKEND_URL}/api/posts?${params.toString()}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json"
    }
  });

  if (!response.ok) {
    throw new Error("Failed to fetch user posts");
  }

  const data = await response.json();

  if (!data.result) {
    throw new Error(data.msg || "Failed to fetch user posts");
  }

  return data.body || [];
}

/**
 * Create a new post (recipe or regular post)
 * Backend endpoint: POST /post/create
 */
export async function createPost(data: { username: string; title: string; content: string; prepTime?: number; ingredients?: Array<{ name: string; amount: string; unit: string }>; instructions?: string[]; images?: Array<{ data: string; contentType: string }> }): Promise<{ postId: string }> {
  const response = await fetch(`${BACKEND_URL}/post/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.msg || "Failed to create post");
  }

  const result = await response.json();

  if (!result.result) {
    throw new Error(result.msg || "Failed to create post");
  }

  return result.data;
}

/**
 * Toggle like/unlike on a post
 * Backend endpoint: POST /post/like
 */
export async function togglePostLike(postId: string, username: string): Promise<{ liked: boolean }> {
  const response = await fetch(`${BACKEND_URL}/post/like`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      username,
      postToLike: postId
    })
  });

  if (!response.ok) {
    throw new Error("Failed to toggle like");
  }

  const data = await response.json();

  if (!data.result) {
    throw new Error(data.msg || "Failed to toggle like");
  }

  return { liked: data.liked };
}

/**
 * Delete a post
 * Backend endpoint: POST /post/delete
 */
export async function deletePostAzure(postId: string, username: string): Promise<boolean> {
  const response = await fetch(`${BACKEND_URL}/post/delete`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      username: username,
      postId: postId
    })
  });

  if (!response.ok) {
    throw new Error("Failed to delete post");
  }

  const data = await response.json();

  if (!data.result) {
    throw new Error(data.msg || "Failed to delete post");
  }

  return true;
}
