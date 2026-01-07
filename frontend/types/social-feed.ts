export interface Translation {
  language: string;
  text: string;
}

export interface TranslatedIngredient {
  name: Translation[];
  amount: string;
  unit: string;
  quantity: string;
}

export interface Ingredient {
  name: string;
  amount?: string;
  unit?: string;
}

export interface CommentData {
  id: string;
  postId: string;
  username: string;
  text: Translation[];
  likesCount: number;
  repliesCount: number;
  parentCommentId?: string;
  createdAt: string;
  isLiked?: boolean;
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
  comments?: CommentData[];
  isBookmarked?: boolean;
  isLiked?: boolean;
  content?: Translation[];
  images?: string[];

}

export interface UserData {
  name: string;
  email: string;
  avatar?: string;
}
