export interface DrinkIngredient {
  name: string;
  amount: string;
  unit: string;
}

export interface AIGeneratedDrink {
  title: string;
  description: string;
  aiReasoning: string;
  tags: string[];
  ingredients: DrinkIngredient[];
  instructions: string[];
  imageUrl?: string;
  generatedImageUrl?: string;
}

export interface DrinkGenerationPreferences {
  spirit?: string;
  flavor?: string;
  strength?: "light" | "medium" | "strong";
}

export interface DrinkGenerationRequest {
  prompt: string;
  preferences: DrinkGenerationPreferences;
}

export interface DrinkGenerationResponse {
  success: boolean;
  data?: AIGeneratedDrink;
  error?: string;
}
