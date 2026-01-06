"use client";

import { useState } from "react";
import { Loader2, SendIcon } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { UserAvatar } from "./user-avatar";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { queryKeys } from "@/providers/react-query-provider";
import { cn, getInitials } from "@/lib/utils";
import { toast } from "sonner";
import { When } from "../conditional/when";
import { createPostComment } from "@/lib/api/comments";

interface CommentInputProps {
  postId: string;
  parentCommentId?: string;
  placeholder?: string;
  onCancel?: () => void;
  className?: string;
  autoFocus?: boolean;
}

export function CommentInput({ postId, parentCommentId, placeholder = "Write a comment...", onCancel, className, autoFocus = false }: CommentInputProps) {
  const { user } = useRequireAuth();
  const username = user?.displayName || "Guest";
  const [commentText, setCommentText] = useState("");
  const queryClient = useQueryClient();

  const { mutate: submitComment, isPending } = useMutation({
    mutationFn: async ({ postId, text, parentCommentId }: { postId: string; text: string; parentCommentId?: string }) => {
      if (!user?.username) {
        throw new Error("You must be logged in to comment");
      }
      return createPostComment({
        postId,
        text,
        username: user.username,
        parentCommentId
      });
    },
    onSuccess: () => {
      // Invalidate both feed and comments queries to refresh the UI
      queryClient.invalidateQueries({ queryKey: queryKeys.feed.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.comments.byPost(postId) });

      setCommentText("");
      onCancel?.();

      toast.success("Comment posted successfully!");
    },
    onError: (error) => {
      console.error("Failed to submit comment:", error);
      toast.error(error instanceof Error ? error.message : "Failed to post comment. Please try again.");
    }
  });

  const handleSubmit = async () => {
    if (!commentText.trim()) return;

    submitComment({
      postId,
      text: commentText.trim(),
      parentCommentId
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSubmit();
    }
    if (e.key === "Escape" && onCancel) {
      onCancel();
    }
  };

  return (
    <div className={cn("flex gap-3 items-start", className)}>
      <UserAvatar src={undefined} fallback={getInitials(username)} size="sm" />
      <div className="flex-1 space-y-2">
        <Textarea value={commentText} onChange={(e) => setCommentText(e.target.value)} onKeyDown={handleKeyDown} placeholder={placeholder} className="min-h-[80px] resize-none" autoFocus={autoFocus} disabled={isPending} />
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Press Ctrl+Enter to submit</span>
          <div className="flex gap-2">
            <When condition={!!onCancel}>
              <Button variant="ghost" size="sm" onClick={onCancel} disabled={isPending}>
                Cancel
              </Button>
            </When>
            <Button size="sm" onClick={handleSubmit} disabled={!commentText.trim() || isPending} className="gap-2">
              <When condition={isPending}>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Posting...
              </When>
              <When condition={!isPending}>
                <SendIcon className="h-3.5 w-3.5" />
                Post
              </When>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
