"use client";

import { useState } from "react";
import { HeartIcon, MessageCircleIcon, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { UserAvatar } from "./user-avatar";
import { Comment } from "./comment";
import { PostData } from "@/types/social-feed";
import { cn, getInitials } from "@/lib/utils";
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
  const [likeCount, setLikeCount] = useState(post.likes);
  const [showComments, setShowComments] = useState(false);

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
          <UserAvatar src={post.author.avatar} fallback={getInitials(post.author.name)} size="md" />
          <div className="flex flex-col">
            <span className="font-semibold">{post.author.name}</span>
            <span className="text-xs text-muted-foreground">{post.timestamp}</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm leading-relaxed">{post.content}</p>
        {post.image ? (
          <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-muted">
            <Image src={post.image} alt="Post image" fill={true} className="object-cover" />
          </div>
        ) : (
          <div className="flex aspect-video w-full items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 bg-muted/50">
            <div className="flex flex-col items-center gap-2 text-muted-foreground">
              <ImageIcon className="h-10 w-10" />
              <span className="text-sm">Image placeholder</span>
            </div>
          </div>
        )}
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
            <span>{post.comments.length}</span>
          </Button>
        </div>

        {showComments && post.comments.length > 0 && (
          <>
            <Separator />
            <div className="w-full space-y-3">
              {post.comments.map((comment) => (
                <Comment
                  key={comment.id}
                  comment={comment}
                  onLike={onCommentLike}
                  onReply={onCommentReply}
                />
              ))}
            </div>
          </>
        )}
      </CardFooter>
    </Card>
  );
}
