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
  author: {
    name: string;
    avatar?: string;
  };
  content: string;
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
