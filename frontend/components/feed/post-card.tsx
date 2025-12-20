"use client";

import { useState } from "react";
import { HeartIcon, MessageCircleIcon, ImageIcon, ClockIcon, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { When } from "@/components/conditional/when";
import { UserAvatar } from "./user-avatar";
import { PostData } from "@/types/social-feed";
import { cn, getInitials, getTranslatedText } from "@/lib/utils";
import Image from "next/image";

interface PostCardProps {
  post: PostData;
  className?: string;
  onLike?: (postId: string) => void;
  onComment?: (postId: string) => void;
  onCommentLike?: (commentId: string) => void;
  onCommentReply?: (commentId: string) => void;
}

export function PostCard({
  post,
  className,
  onLike,
  onComment,
  onCommentLike,
  onCommentReply,
}: PostCardProps) {
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(post.likesCount);
  const [showComments, setShowComments] = useState(false);

  const title = getTranslatedText(post.title);
  const content = getTranslatedText(post.texts);
  const displayName = post.username;

  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikeCount(isLiked ? likeCount - 1 : likeCount + 1);
    onLike?.(post.id);
  };

  const handleToggleComments = () => {
    setShowComments(!showComments);
    if (!showComments) {
      onComment?.(post.id);
    }
  };

  return (
    <Card className={cn("w-full", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <UserAvatar src={undefined} fallback={getInitials(displayName)} size="md" />
          <div className="flex flex-col">
            <span className="font-semibold">{displayName}</span>
            <span className="text-xs text-muted-foreground">{post.createdAt}</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <When condition={!!title}>
          <h3 className="text-lg font-semibold">{title}</h3>
        </When>
        <p className="text-sm leading-relaxed">{content}</p>

        {/* Recipe Information */}
        <When
          condition={Boolean(
            (post.prepTime !== null && post.prepTime !== undefined) ||
            (post.ingredients && post.ingredients.length > 0) ||
            (post.instructions && post.instructions.length > 0)
          )}
        >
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
                    const ingredientName = getTranslatedText(ingredient.name);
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
                    const instructionText = getTranslatedText(instruction);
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
            <Image
              src={post.imageUrls![0]}
              alt={title || "Post image"}
              fill={true}
              className="object-cover"
            />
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
          <Button
            variant="ghost"
            size="sm"
            className={cn("gap-2", isLiked && "text-red-500 hover:text-red-600")}
            onClick={handleLike}
          >
            <HeartIcon className={cn("h-4 w-4", isLiked && "fill-current")} />
            <span>{likeCount}</span>
          </Button>
          <Button variant="ghost" size="sm" className="gap-2" onClick={handleToggleComments}>
            <MessageCircleIcon className="h-4 w-4" />
            <span>{post.commentsCount}</span>
          </Button>
        </div>

        <When condition={showComments && post.commentsCount > 0}>
          <>
            <Separator />
            <div className="w-full space-y-3 text-sm text-muted-foreground">
              <p>Comments need to be fetched separately</p>
            </div>
          </>
        </When>
      </CardFooter>
    </Card>
  );
}
