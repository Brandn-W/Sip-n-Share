import { BACKEND_URL } from "@/config";

export interface User {
  id: string;
  username: string;
  displayName?: string;
  bio?: string;
  avatarURL?: string;
  createdAt?: string;
  isFollowing: boolean;
}

export async function searchUsers(query: string, currentUsername: string): Promise<User[]> {
  const url = new URL(`${BACKEND_URL}/api/user/search`);
  if (currentUsername) {
    url.searchParams.append("username", currentUsername);
  }
  if (query) {
    url.searchParams.append("search", query);
  }
  const response = await fetch(url.toString(), {
    method: "GET",
    headers: { "Content-Type": "application/json" }
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch users: ${response.statusText}`);
  }
  const data = await response.json();
  if (!data.result) {
    throw new Error(data.msg || "Backend reported an error");
  }
  return data.users;
}

export async function toggleFollowUser(targetUsername: string, loggedInUser: string, toFollow: boolean) {
  let endpoint = "";
  let body = {};
  if (toFollow) {
    endpoint = `${BACKEND_URL}/api/user/follow`;
    body = { loggedInUser: loggedInUser, userToFollow: targetUsername };
  } else {
    endpoint = `${BACKEND_URL}/api/user/unfollow`;
    body = { loggedInUser: loggedInUser, userToUnfollow: targetUsername };
  }
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  if (!response.ok) {
    throw new Error("Failed to toggle follow function");
  }
  return response.json();
}
