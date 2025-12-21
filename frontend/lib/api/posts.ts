import { BACKEND_URL } from "@/config";

/**
 * API service for post management
 */

/**
 * Create a new post (recipe or regular post)
 * Backend endpoint: POST /post/create
 */
export async function createPost(data: {
  username: string;
  title: string;
  content: string;
  prepTime?: number;
  ingredients?: Array<{ name: string; amount: string; unit: string }>;
  instructions?: string[];
  images?: Array<{ data: string; contentType: string }>;
}): Promise<{ postId: string }> {
  const response = await fetch(`${BACKEND_URL}/post/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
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
