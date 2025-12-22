import { BACKEND_URL } from "@/config";
import type { DrinkGenerationRequest, AIGeneratedDrink } from "@/types/ai-generator";

/**
 * API service for AI drink generation
 *
 * 
 */

/**
 * Generate a drink recipe using AI
 *
 * Backend endpoint: POST /api/ai/generate-drink
 * Expected request body: { prompt: string, preferences: { spirit?, flavor?, strength? } }
 * Expected response: { result: boolean, data: AIGeneratedDrink, msg?: string }
 *
 * @param request - The drink generation request with prompt and preferences
 * @returns Promise<AIGeneratedDrink>
 */
export async function generateDrink(
  request: DrinkGenerationRequest
): Promise<AIGeneratedDrink> {
  const response = await fetch(`${BACKEND_URL}/api/ai/generate-drink`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.msg || "Failed to generate drink");
  }

  const data = await response.json();
  if (!data.result || !data.data) {
    throw new Error(data.msg || "Failed to generate drink");
  }

  return data.data;
}

/**
 * Generate an image for a drink recipe using AI
 *
 * Backend endpoint to implement: POST /api/ai/generate-image
 * Expected request body: { drinkTitle: string, description: string, ingredients: string[] }
 * Expected response: { success: boolean, imageUrl: string, error?: string }
 *
 * @param drinkTitle - The name of the drink
 * @param description - Description of the drink
 * @returns Promise<string> - URL of the generated image
 */
export async function generateDrinkImage(drinkTitle: string, description: string): Promise<string> {
  const response = await fetch(`${BACKEND_URL}/api/ai/generate-image`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ drinkTitle, description }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.msg || "Failed to generate image");
  }

  const data = await response.json();
  if (!data.result || !data.imageData) {
    throw new Error(data.msg || "Failed to generate image");
  }

  // Return base64 data URL for display (not uploaded to blob yet)
  return `data:image/png;base64,${data.imageData}`;
}

/**
 * Save an AI-generated drink to user's recipes
 *
 * Backend endpoint: POST /post/create
 * Expected request body: { username, title, content, ingredients, instructions, images, autoBookmark? }
 * Expected response: { result: boolean, data: { postId: string, bookmarked?: boolean } }
 *
 * @param drink - The generated drink to save
 * @param username - Username of the user
 * @param autoBookmark - Whether to auto-bookmark the post
 * @returns Promise<{ postId: string; bookmarked?: boolean }> - The saved post ID and bookmark status
 */
export async function saveDrink(
  drink: AIGeneratedDrink,
  username: string,
  autoBookmark: boolean = false
): Promise<{ postId: string; bookmarked?: boolean }> {
  // Prepare images for /post/create endpoint (base64 format)
  let images: Array<{ data: string; contentType: string }> | undefined;

  if (drink.generatedImageUrl && drink.generatedImageUrl.startsWith("data:image")) {
    // Extract base64 data and content type from data URL
    const [metadata, base64Data] = drink.generatedImageUrl.split(",");
    const contentType = metadata.split(";")[0].split(":")[1] || "image/png";

    images = [
      {
        data: base64Data,
        contentType: contentType,
      },
    ];
  }

  // Use existing /post/create endpoint to save the generated drink
  // The backend will upload the image to blob storage automatically
  const response = await fetch(`${BACKEND_URL}/post/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      username,
      title: drink.title,
      content: drink.description,
      ingredients: drink.ingredients,
      instructions: drink.instructions,
      images,
      autoBookmark,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.msg || "Failed to save drink");
  }

  const data = await response.json();
  if (!data.result || !data.data || !data.data.postId) {
    throw new Error(data.msg || "Failed to save drink");
  }

  return {
    postId: data.data.postId,
    bookmarked: data.data.bookmarked,
  };
}
