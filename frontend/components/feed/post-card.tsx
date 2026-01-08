"use client";

import { useState } from "react";
import { HeartIcon, MessageCircleIcon, ImageIcon, ClockIcon, UtensilsCrossed, BookmarkIcon, Loader2 } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { When } from "@/components/conditional/when";
import { UserAvatar } from "./user-avatar";
import { CommentThread } from "./comment-thread";
import { CommentInput } from "./comment-input";
import { PostData } from "@/types/social-feed";
import { queryKeys } from "@/providers/react-query-provider";
import { cn, getInitials, getTranslatedText } from "@/lib/utils";
import { toast } from "sonner";
import Image from "next/image";
import { toggleBookmark } from "@/lib/api/bookmarks";
import { togglePostLike, deletePostAzure } from "@/lib/api/posts";
import { getPostComments } from "@/lib/api/comments";
import { useAtomValue } from "jotai";
import { authAtom } from "@/atoms/auth";
import { preferredLanguageAtom } from "@/atoms/language";
import { useRouter } from "next/navigation";

interface PostCardProps {
  post: PostData;
  className?: string;
}

export function PostCard({ post, className }: PostCardProps) {
  const [isLiked, setIsLiked] = useState(post.isLiked || false);
  const [likeCount, setLikeCount] = useState(post.likesCount);
  const [isBookmarked, setIsBookmarked] = useState(post.isBookmarked || false);
  const [showComments, setShowComments] = useState(false);
  const queryClient = useQueryClient();
  const auth = useAtomValue(authAtom);
  const preferredLanguage = useAtomValue(preferredLanguageAtom);
  const router = useRouter();

  const title = getTranslatedText(post.title, preferredLanguage);
  const content = getTranslatedText(post.texts, preferredLanguage);
  const displayName = post.username;

  const handleProfileClick = () => {
    router.push(`/profile/${post.username}`);
  };

  const { mutate: likePost } = useMutation({
    mutationFn: async (postId: string) => {
      if (!auth?.username) {
        throw new Error("You must be logged in to like posts");
      }
      return togglePostLike(postId, auth.username);
    },
    onMutate: async () => {
      setIsLiked(!isLiked);
      setLikeCount(isLiked ? likeCount - 1 : likeCount + 1);
    },
    onError: () => {
      setIsLiked(!isLiked);
      setLikeCount(isLiked ? likeCount + 1 : likeCount - 1);
      toast.error("Failed to like post");
    },
    onSuccess: (data) => {
      setIsLiked(data.liked);
      queryClient.invalidateQueries({ queryKey: queryKeys.feed.all });
    }
  });

  const handleLike = () => {
    likePost(post.id);
  };

  const { mutate: bookmarkPost } = useMutation({
    mutationFn: async (postId: string) => {
      if (!auth?.username) {
        throw new Error("You must be logged in to bookmark posts");
      }
      return toggleBookmark(postId, auth.username);
    },
    onMutate: async () => {
      setIsBookmarked(!isBookmarked);
    },
    onError: () => {
      setIsBookmarked(!isBookmarked);
      toast.error("Failed to update bookmark");
    },
    onSuccess: (data) => {
      setIsBookmarked(data.bookmarked);
      queryClient.invalidateQueries({ queryKey: queryKeys.bookmarks.all });
    }
  });

  const handleBookmark = () => {
    bookmarkPost(post.id);
  };

  const handleToggleComments = () => {
    setShowComments(!showComments);
  };

  const deletePost = async (id: string, username: string | undefined) => {
    // call endpoint delete fn
    if (username !== undefined) {
      const deleted = await deletePostAzure(id, username);
      if (deleted) {
        window.location.reload();
      }
    } else {
      console.log("Rip Bozo");
    }
  };

  // Fetch comments when the comments section is expanded
  const {
    data: comments,
    isLoading: isLoadingComments,
    isError: isCommentsError
  } = useQuery({
    queryKey: queryKeys.comments.byPost(post.id),
    queryFn: () => getPostComments(post.id, auth?.username),
    enabled: showComments, // Only fetch when comments section is visible
    staleTime: 30 * 1000 // Consider data fresh for 30 seconds
  });

  return (
    <Card className={cn("w-full", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <button onClick={handleProfileClick} className="flex items-center gap-3 hover:opacity-80 transition-opacity w-fit">
            <UserAvatar src={undefined} fallback={getInitials(displayName)} size="md" />
            <div className="flex flex-col">
              <span className="font-semibold">{displayName}</span>
              <span className="text-xs text-muted-foreground" suppressHydrationWarning>
                {post.createdAt}
              </span>
            </div>
          </button>
          {auth?.username == post.username && (
            <button
              onClick={() => {
                deletePost(post.id, auth?.username);
              }}
              className="ml-auto text-muted-foreground hover:text-red-500 transition-colors p-1 rounded-md hover:bg-red-50"
              title="Delete post">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 6h18" />
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
              </svg>
            </button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <When condition={!!title}>
          <h3 className="text-lg font-semibold">{title}</h3>
        </When>
        <p className="text-sm leading-relaxed">{content}</p>

        {/* Recipe Information */}
        <When condition={Boolean((post.prepTime !== null && post.prepTime !== undefined) || (post.ingredients && post.ingredients.length > 0) || (post.instructions && post.instructions.length > 0))}>
          <div className="rounded-lg border bg-muted/30 p-4 space-y-4">
            {/* Prep Time */}
            <When condition={Boolean(post.prepTime !== null && post.prepTime !== undefined)}>
              <div className="flex items-center gap-2">
                <ClockIcon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">
                  Prep Time: {post.prepTime} {post.prepTime === 1 ? "minute" : "minutes"}
                </span>
              </div>
            </When>

            {/* Ingredients */}
            <When condition={Boolean(post.ingredients && post.ingredients.length > 0)}>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <UtensilsCrossed className="h-4 w-4 text-muted-foreground" />
                  <h4 className="text-sm font-semibold">Ingredients</h4>
                </div>
                <ul className="space-y-1.5 pl-6">
                  {post.ingredients!.map((ingredient, idx) => {
                    const ingredientName = getTranslatedText(ingredient.name, preferredLanguage);
                    return (
                      <li key={idx} className="text-sm text-muted-foreground list-disc">
                        <span className="font-medium">{ingredientName}</span>
                        <When condition={Boolean(ingredient.amount && ingredient.unit)}>
                          <span className="ml-2">
                            - {ingredient.amount} {ingredient.unit}
                          </span>
                        </When>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </When>

            {/* Instructions */}
            <When condition={Boolean(post.instructions && post.instructions.length > 0)}>
              <div className="space-y-2">
                <h4 className="text-sm font-semibold">Instructions</h4>
                <ol className="space-y-2 pl-6">
                  {post.instructions!.map((instruction, idx) => {
                    const instructionText = getTranslatedText(instruction, preferredLanguage);
                    return (
                      <li key={idx} className="text-sm text-muted-foreground list-decimal">
                        {instructionText}
                      </li>
                    );
                  })}
                </ol>
              </div>
            </When>
          </div>
        </When>

        {/* Images */}
        <When condition={Boolean(post.imageUrls && post.imageUrls.length > 0)}>
          <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-muted">
            <Image src={post.imageUrls![0]} alt={title || "Post image"} fill={true} className="object-cover" />
          </div>
        </When>
        <When condition={Boolean(!post.imageUrls || post.imageUrls?.length === 0)}>
          <div className="flex aspect-video w-full items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 bg-muted/50">
            <div className="flex flex-col items-center gap-2 text-muted-foreground">
              <ImageIcon className="h-10 w-10" />
              <span className="text-sm">No image</span>
            </div>
          </div>
        </When>
      </CardContent>

      <CardFooter className="flex flex-col gap-3 pt-0">
        <div className="flex w-full items-center gap-4">
          <Button variant="ghost" size="sm" className={cn("gap-2", isLiked && "text-red-500 hover:text-red-600")} onClick={handleLike}>
            <HeartIcon className={cn("h-4 w-4", isLiked && "fill-current")} />
            <span>{likeCount}</span>
          </Button>
          <Button variant="ghost" size="sm" className="gap-2" onClick={handleToggleComments}>
            <MessageCircleIcon className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className={cn("gap-2", isBookmarked && "text-blue-500 hover:text-blue-600")} onClick={handleBookmark}>
            <BookmarkIcon className={cn("h-4 w-4", isBookmarked && "fill-current")} />
          </Button>
        </div>

        <When condition={showComments}>
          <>
            <Separator />
            <div className="w-full space-y-4">
              <CommentInput postId={post.id} placeholder="Write a comment..." />

              {isLoadingComments ? (
                <div className="flex items-center justify-center py-6 gap-2 text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm">Loading comments...</span>
                </div>
              ) : isCommentsError ? (
                <div className="py-4 text-center text-sm text-destructive">Failed to load comments. Please try again.</div>
              ) : comments && comments.length > 0 ? (
                <>
                  <Separator />
                  <CommentThread comments={comments} />
                </>
              ) : (
                <div className="py-4 text-center text-sm text-muted-foreground">No comments yet. Be the first to comment!</div>
              )}
            </div>
          </>
        </When>
      </CardFooter>
    </Card>
  );
}
