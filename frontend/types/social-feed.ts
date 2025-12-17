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
  author: { name: string; avatar?: string };
  title?: string;             // new: post title (recipe title)
  content: string;            // short description / body
  prepTime?: string;          // new: e.g., "10 min"
  ingredients?: Ingredient[]; // new
  instructions?: string[];    // new
  image?: string;
  likes: number;
  timestamp: string;
  comments: CommentData[];
}

export interface UserData {
  name: string;
  email: string;
  avatar?: string;
}
