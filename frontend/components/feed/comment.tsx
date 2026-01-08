"use client";

import { useState } from "react";
import { HeartIcon, MessageCircleIcon, CornerDownRightIcon } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "./user-avatar";
import { CommentInput } from "./comment-input";
import { CommentData } from "@/types/social-feed";
import { queryKeys } from "@/providers/react-query-provider";
import { cn, getInitials, getTranslatedText, formatTimeAgo } from "@/lib/utils";
import { toast } from "sonner";
import { toggleCommentLike, deleteCommentAzure } from "@/lib/api/comments";
import { useAtomValue } from "jotai";
import { authAtom } from "@/atoms/auth";
import { preferredLanguageAtom } from "@/atoms/language";

export interface CommentNode extends CommentData {
  children: CommentNode[];
}

interface CommentProps {
  comment: CommentData;
  replies?: CommentNode[];
  className?: string;
  depth?: number;
}

const MAX_NESTING_DEPTH = 5;

export function Comment({ comment, replies = [], className, depth = 0 }: CommentProps) {
  const [isLiked, setIsLiked] = useState(comment.isLiked ?? false);
  const [likeCount, setLikeCount] = useState(comment.likesCount);
  const [showReplies, setShowReplies] = useState(depth < 2);
  const [isReplying, setIsReplying] = useState(false);
  const queryClient = useQueryClient();
  const auth = useAtomValue(authAtom);
  const preferredLanguage = useAtomValue(preferredLanguageAtom);

  const commentText = getTranslatedText(comment.text, preferredLanguage);
  const isNested = depth > 0;

  const { mutate: likeComment } = useMutation({
    mutationFn: async (commentId: string) => {
      if (!auth?.username) {
        throw new Error("You must be logged in to like comments");
      }
      return toggleCommentLike(commentId, auth.username);
    },
    onMutate: async () => {
      setIsLiked(!isLiked);
      setLikeCount(isLiked ? likeCount - 1 : likeCount + 1);
    },
    onError: () => {
      setIsLiked(!isLiked);
      setLikeCount(isLiked ? likeCount + 1 : likeCount - 1);
      toast.error("Failed to like comment");
    },
    onSuccess: (data) => {
      setIsLiked(data.liked);
      queryClient.invalidateQueries({ queryKey: queryKeys.feed.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.comments.byPost(comment.postId) });
    }
  });

  const handleLike = () => {
    likeComment(comment.id);
  };

  const toggleReplies = () => {
    setShowReplies(!showReplies);
  };

  const handleClickReplyButton = () => {
    setIsReplying(true);
    setShowReplies(true);
  };

  const handleCancelReply = () => {
    setIsReplying(false);
  };

  const deleteComment = async (id: string, username: string | undefined) => {
    // call endpoint delete fn
    if (username !== undefined) {
      const deleted = await deleteCommentAzure(id, username);
      if (deleted) {
        window.location.reload();
      }
    } else {
      console.log("Rip Bozo");
    }
  };

  return (
    <div className={cn("group", className)}>
      <div className={cn("flex gap-3", isNested && "relative")}>
        {isNested && <div className="absolute -left-4 top-0 h-5 w-4 border-b-2 border-l-2 border-muted-foreground/20 rounded-bl-lg" />}
        <UserAvatar src={undefined} fallback={getInitials(comment.username)} size="sm" />
        <div className="flex-1 min-w-0 space-y-1">
          <div className="rounded-xl bg-muted/60 px-3.5 py-2.5 backdrop-blur-sm">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-semibold text-foreground">{comment.username}</span>
              <span className="text-[11px] text-muted-foreground">{formatTimeAgo(comment.createdAt)}</span>
              {auth?.username == comment.username && (
                <button
                  onClick={() => {
                    deleteComment(comment.id, auth?.username);
                  }}
                  className="ml-auto text-muted-foreground hover:text-red-500 transition-colors p-1 rounded-md hover:bg-red-50"
                  title="Delete comment">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 6h18" />
                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                  </svg>
                </button>
              )}
            </div>
            <p className="mt-1 text-sm text-foreground/90 leading-relaxed wrap-break-word">{commentText}</p>
          </div>

          <div className="flex items-center gap-0.5 pl-1">
            <Button variant="ghost" size="sm" className={cn("h-7 gap-1.5 px-2 text-xs font-medium transition-colors", isLiked ? "text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30" : "text-muted-foreground hover:text-foreground")} onClick={handleLike}>
              <HeartIcon className={cn("h-3.5 w-3.5", isLiked && "fill-current")} />
              {likeCount > 0 && <span>{likeCount}</span>}
            </Button>
            <Button variant="ghost" size="sm" className="h-7 gap-1.5 px-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors" onClick={handleClickReplyButton}>
              <MessageCircleIcon className="h-3.5 w-3.5" />
              Reply
            </Button>
            {replies.length > 0 && (
              <Button variant="ghost" size="sm" className="h-7 gap-1.5 px-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors" onClick={toggleReplies}>
                <CornerDownRightIcon className="h-3.5 w-3.5" />
                {showReplies ? "Hide" : "Show"} {replies.length} {replies.length === 1 ? "reply" : "replies"}
              </Button>
            )}
          </div>

          {/* Reply Input */}
          {isReplying && (
            <div className="mt-3 pl-0">
              <CommentInput postId={comment.postId} parentCommentId={comment.id} placeholder="Write a reply..." onCancel={handleCancelReply} autoFocus={true} />
            </div>
          )}

          {/* Nested replies */}
          {showReplies && replies.length > 0 && (
            <div className={cn("mt-2 space-y-3 pl-4 relative", depth < MAX_NESTING_DEPTH - 1 && "before:absolute before:left-0 before:top-0 before:bottom-4 before:w-0.5 before:bg-linear-to-b before:from-muted-foreground/20 before:to-transparent")}>
              {replies.map((reply) => (
                <Comment key={reply.id} comment={reply} replies={reply.children || []} depth={Math.min(depth + 1, MAX_NESTING_DEPTH)} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
