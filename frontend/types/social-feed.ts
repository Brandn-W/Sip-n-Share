export interface Translation {
  language: string;
  text: string;
}

export interface TranslatedIngredient {
  name: Translation[];
  amount: string;
  unit: string;
}

export interface Ingredient {
  name: string;
  amount?: string;
  unit?: string;
}

export interface CommentData {
  id: string;
  author: {
    name: string;
    avatar?: string;
  };
  content: string;
  likes: number;
  timestamp: string;
  replies?: CommentData[];
}

export interface PostData {
  id: string;
  username: string;
  title: Translation[];
  texts: Translation[];
  prepTime?: number | null;
  ingredients?: TranslatedIngredient[];
  instructions?: Translation[][];
  imageUrls?: string[];
  createdAt: string;
  likesCount: number;
  commentsCount: number;
}

export interface UserData {
  name: string;
  email: string;
  avatar?: string;
}
