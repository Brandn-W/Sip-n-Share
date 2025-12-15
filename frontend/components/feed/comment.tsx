"use client";

import { useState } from "react";
import { HeartIcon, MessageCircleIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "./user-avatar";
import { CommentData } from "@/types/social-feed";
import { cn, getInitials } from "@/lib/utils";

interface CommentProps {
  comment: CommentData;
  className?: string;
  onLike?: (commentId: string) => void;
  onReply?: (commentId: string) => void;
  isReply?: boolean;
}

export function Comment({ comment, className, onLike, onReply, isReply = false }: CommentProps) {
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(comment.likes);

  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikeCount(isLiked ? likeCount - 1 : likeCount + 1);
    onLike?.(comment.id);
  };

  return (
    <div className={cn("flex gap-3", isReply && "ml-10", className)}>
      <UserAvatar
        src={comment.author.avatar}
        fallback={getInitials(comment.author.name)}
        size="sm"
      />
      <div className="flex-1 space-y-1">
        <div className="rounded-lg bg-muted p-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">{comment.author.name}</span>
            <span className="text-xs text-muted-foreground">{comment.timestamp}</span>
          </div>
          <p className="mt-1 text-sm">{comment.content}</p>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className={cn("h-7 gap-1 px-2 text-xs", isLiked && "text-red-500 hover:text-red-600")}
            onClick={handleLike}
          >
            <HeartIcon className={cn("h-3.5 w-3.5", isLiked && "fill-current")} />
            {likeCount > 0 && <span>{likeCount}</span>}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 gap-1 px-2 text-xs"
            onClick={() => onReply?.(comment.id)}
          >
            <MessageCircleIcon className="h-3.5 w-3.5" />
            Reply
          </Button>
        </div>

        {/* Nested replies */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-2 space-y-2">
            {comment.replies.map((reply) => (
              <Comment key={reply.id} comment={reply} onLike={onLike} onReply={onReply} isReply />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
