import { BACKEND_URL } from "@/config";
import type {
  TasteProfile,
  CreateTasteProfileRequest,
  GetRecommendationsRequest,
  TasteRecommendation,
} from "@/types/taste-tracker";

/**
 * API service for taste tracking and recommendations
 */

/**
 * Get all taste profiles for a user
 * Backend endpoint: GET /api/taste/profiles?username={username}
 */
export async function getTasteProfiles(username: string): Promise<TasteProfile[]> {
  const response = await fetch(
    `${BACKEND_URL}/api/taste/profiles?username=${encodeURIComponent(username)}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch taste profiles");
  }

  const data = await response.json();

  if (!data.result) {
    throw new Error(data.msg || "Failed to fetch taste profiles");
  }

  return data.body || [];
}

/**
 * Create a new taste profile
 * Backend endpoint: POST /api/taste/profile
 */
export async function createTasteProfile(data: CreateTasteProfileRequest): Promise<TasteProfile> {
  const response = await fetch(`${BACKEND_URL}/api/taste/profile`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error("Failed to create taste profile");
  }

  const responseData = await response.json();

  if (!responseData.result) {
    throw new Error(responseData.msg || "Failed to create taste profile");
  }

  return responseData.body;
}

/**
 * Get AI-powered drink recommendations based on taste history
 * Backend endpoint: POST /api/taste/recommendations
 */
export async function getRecommendations(
  data: GetRecommendationsRequest
): Promise<TasteRecommendation> {
  const response = await fetch(`${BACKEND_URL}/api/taste/recommendations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error("Failed to get recommendations");
  }

  const responseData = await response.json();

  if (!responseData.result) {
    throw new Error(responseData.msg || "Failed to get recommendations");
  }

  return responseData.body;
}
