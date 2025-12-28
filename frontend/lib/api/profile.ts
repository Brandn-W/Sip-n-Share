import { BACKEND_URL } from "@/config";

/**
 * API service for user profile management
 */

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  avatarURL: string;
  createdAt: string;
}

export interface UserStats {
  followerCount: number;
  followingCount: number;
}

export interface FollowStatusResponse {
  isFollowing: boolean;
}

/**
 * Get user profile by username
 * Backend endpoint: GET /api/user/profile?username={username}
 */
export async function getUserProfile(username: string): Promise<UserProfile> {
  const response = await fetch(
    `${BACKEND_URL}/api/user/profile?username=${encodeURIComponent(username)}`,
    {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch user profile");
  }

  const data = await response.json();
  if (!data.result) {
    throw new Error(data.msg || "Failed to fetch user profile");
  }

  return data.body;
}

/**
 * Get user statistics (follower and following counts)
 * Backend endpoint: GET /api/user/stats?username={username}
 */
export async function getUserStats(username: string): Promise<UserStats> {
  const response = await fetch(
    `${BACKEND_URL}/api/user/stats?username=${encodeURIComponent(username)}`,
    {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch user stats");
  }

  const data = await response.json();
  if (!data.result) {
    throw new Error(data.msg || "Failed to fetch user stats");
  }

  return data.body;
}

/**
 * Check if viewerUsername is following profileUsername
 * Backend endpoint: GET /api/user/follow-status?viewerUsername={viewer}&profileUsername={profile}
 */
export async function getFollowStatus(
  viewerUsername: string,
  profileUsername: string
): Promise<boolean> {
  const response = await fetch(
    `${BACKEND_URL}/api/user/follow-status?viewerUsername=${encodeURIComponent(
      viewerUsername
    )}&profileUsername=${encodeURIComponent(profileUsername)}`,
    {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch follow status");
  }

  const data = await response.json();
  if (!data.result) {
    throw new Error(data.msg || "Failed to fetch follow status");
  }

  return data.body.isFollowing;
}

/**
 * Follow a user
 * Backend endpoint: POST /api/user/follow
 */
export async function followUser(
  loggedInUser: string,
  userToFollow: string
): Promise<void> {
  const response = await fetch(`${BACKEND_URL}/api/user/follow`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ loggedInUser, userToFollow }),
  });

  if (!response.ok) {
    throw new Error("Failed to follow user");
  }

  const data = await response.json();
  if (!data.result) {
    throw new Error(data.msg || "Failed to follow user");
  }
}

/**
 * Unfollow a user
 * Backend endpoint: POST /api/user/unfollow
 */
export async function unfollowUser(
  loggedInUser: string,
  userToUnfollow: string
): Promise<void> {
  const response = await fetch(`${BACKEND_URL}/api/user/unfollow`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ loggedInUser, userToUnfollow }),
  });

  if (!response.ok) {
    throw new Error("Failed to unfollow user");
  }

  const data = await response.json();
  if (!data.result) {
    throw new Error(data.msg || "Failed to unfollow user");
  }
}

/**
 * Update user profile
 * Backend endpoint: PUT /user/update
 */
export async function updateUserProfile(data: {
  username: string;
  displayName?: string;
  bio?: string;
  avatar?: { data: string; contentType: string };
}): Promise<void> {
  const response = await fetch(`${BACKEND_URL}/user/update`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.msg || "Failed to update profile");
  }

  const result = await response.json();
  if (!result.result) {
    throw new Error(result.msg || "Failed to update profile");
  }
}
