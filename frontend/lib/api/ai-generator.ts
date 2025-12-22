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
 * Backend endpoint to implement: POST /api/drinks/save
 * Expected request body: { drink: AIGeneratedDrink, username: string }
 * Expected response: { success: boolean, drinkId: string, error?: string }
 *
 * @param drink - The generated drink to save
 * @param token - Authentication token
 * @returns Promise<string> - The saved drink ID
 */
export async function saveDrink(
  drink: AIGeneratedDrink,
  username: string
): Promise<string> {
  let imageUrl: string | undefined;

  // If there's a generated image (base64 data URL), upload it to blob storage
  if (drink.generatedImageUrl && drink.generatedImageUrl.startsWith("data:image")) {
    try {
      // Extract base64 data from data URL
      const base64Data = drink.generatedImageUrl.split(",")[1];

      // Upload to blob storage
      const uploadResponse = await fetch(`${BACKEND_URL}/api/ai/upload-image`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          imageData: base64Data,
          drinkTitle: drink.title,
        }),
      });

      if (uploadResponse.ok) {
        const uploadData = await uploadResponse.json();
        if (uploadData.result && uploadData.imageUrl) {
          imageUrl = uploadData.imageUrl;
        }
      }
    } catch (err) {
      console.error("Failed to upload image:", err);
      // Continue saving drink without image
    }
  }

  // Use existing /post/create endpoint to save the generated drink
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
      images: imageUrl ? [{ url: imageUrl }] : undefined,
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

  return data.data.postId;
}
