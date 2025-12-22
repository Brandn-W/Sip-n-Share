export interface TasteProfile {
  id: string;
  username: string;
  recipeId: string;
  recipeName?: string;
  recipeCategory?: string;
  rating: number; // 1-5
  notes: string;
  dateTried: string; // ISO date string
  flavorTags: string[];
  createdAt: string;
}

export interface TasteRecommendation {
  taste_analysis: string;
  recommendations: {
    name: string;
    description: string;
    why_recommended: string;
    category: string;
    ingredients: {
      name: string;
      amount: string;
      unit: string;
    }[];
    instructions: string[];
  }[];
}

export interface CreateTasteProfileRequest {
  username: string;
  recipeId: string;
  recipeName: string;
  recipeCategory: string;
  rating: number;
  notes: string;
  dateTried: string;
  flavorTags: string[];
}

export interface GetRecommendationsRequest {
  username: string;
  tasteHistory: {
    recipe_name: string;
    category: string;
    rating: number;
    flavor_tags: string[];
    notes: string;
  }[];
}
