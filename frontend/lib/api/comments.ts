import { BACKEND_URL } from "@/config";
import type { CommentData } from "@/types/social-feed";

/**
 * API service for comment management
 */

interface BackendComment {
  id: string;
  username: string;
  texts: Array<{ language: string; text: string }>;
  postId: string;
  repliesTo: string | null;
  createdAt: string;
  likesCount?: number;
  isLiked?: boolean;
}

/**
 * Transform backend comment format to frontend CommentData format
 */
function transformComment(comment: BackendComment): CommentData {
  return {
    id: comment.id,
    postId: comment.postId,
    username: comment.username,
    text: comment.texts,
    likesCount: comment.likesCount ?? 0,
    repliesCount: 0, // Will be calculated client-side from the tree
    parentCommentId: comment.repliesTo || undefined,
    createdAt: comment.createdAt,
    isLiked: comment.isLiked ?? false
  };
}

/**
 * Get all comments for a specific post
 * Backend endpoint: GET /post/comments?postId={postId}&viewerUsername={viewerUsername}
 */
export async function getPostComments(postId: string, viewerUsername?: string): Promise<CommentData[]> {
  const params = new URLSearchParams({ postId });
  if (viewerUsername) {
    params.append("viewerUsername", viewerUsername);
  }

  const response = await fetch(`${BACKEND_URL}/post/comments?${params.toString()}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json"
    }
  });

  if (!response.ok) {
    throw new Error("Failed to fetch comments");
  }

  const data = await response.json();

  if (!data.result) {
    throw new Error(data.msg || "Failed to fetch comments");
  }

  const comments: BackendComment[] = data.body || [];
  return comments.map(transformComment);
}

/**
 * Create a new comment on a post
 * Backend endpoint: POST /post/comment
 */
export async function createPostComment(data: { postId: string; text: string; username: string; parentCommentId?: string }): Promise<{ success: boolean }> {
  const endpoint = data.parentCommentId ? "/comment/reply" : "/post/comment";

  const response = await fetch(`${BACKEND_URL}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      text: data.text,
      username: data.username,
      post: data.postId,
      repliesTo: data.parentCommentId || null
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.msg || "Failed to create comment");
  }

  const result = await response.json();

  if (!result.result) {
    throw new Error(result.msg || "Failed to create comment");
  }

  return { success: true };
}

/**
 * Toggle like/unlike on a comment
 * Backend endpoint: POST /comment/like
 */
export async function toggleCommentLike(commentId: string, username: string): Promise<{ liked: boolean }> {
  const response = await fetch(`${BACKEND_URL}/comment/like`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      username,
      commentToLike: commentId
    })
  });

  if (!response.ok) {
    throw new Error("Failed to toggle comment like");
  }

  const data = await response.json();

  if (!data.result) {
    throw new Error(data.msg || "Failed to toggle comment like");
  }

  return { liked: data.liked };
}

/**
 * Delete a comment
 * Backend endpoint: POST /comment/delete
 */
export async function deleteCommentAzure(commentId: string, username: string): Promise<boolean> {
  const response = await fetch(`${BACKEND_URL}/comment/delete`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      username: username,
      id: commentId
    })
  });

  if (!response.ok) {
    throw new Error("Failed to delete comment");
  }

  const data = await response.json();

  if (!data.result) {
    throw new Error(data.msg || "Failed to delete comment");
  }

  return true;
}
