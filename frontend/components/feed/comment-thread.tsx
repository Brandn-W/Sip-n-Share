"use client";

import { useMemo } from "react";
import { Comment, CommentNode } from "./comment";
import { CommentData } from "@/types/social-feed";
import { cn } from "@/lib/utils";

interface CommentThreadProps {
  comments: CommentData[];
  className?: string;
}

function buildCommentTree(comments: CommentData[]): CommentNode[] {
  const commentMap = new Map<string, CommentNode>();
  const rootComments: CommentNode[] = [];

  comments.forEach((comment) => {
    commentMap.set(comment.id, { ...comment, children: [] });
  });

  comments.forEach((comment) => {
    const node = commentMap.get(comment.id);
    if (!node) return;

    if (comment.parentCommentId) {
      const parent = commentMap.get(comment.parentCommentId);
      parent!.children.push(node);
    } else {
      rootComments.push(node);
    }
  });

  const sortChildrenRecursively = (nodes: CommentNode[]) => {
    nodes.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    nodes.forEach((node) => sortChildrenRecursively(node.children));
  };

  sortChildrenRecursively(rootComments);

  return rootComments;
}

export function CommentThread({ comments, className }: CommentThreadProps) {
  const commentTree = useMemo(() => buildCommentTree(comments), [comments]);

  if (comments.length === 0) {
    return (
      <div className={cn("py-4 text-center text-sm text-muted-foreground", className)}>
        No comments yet. Be the first to comment!
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      {commentTree.map((comment) => (
        <Comment key={comment.id} comment={comment} replies={comment.children} depth={0} />
      ))}
    </div>
  );
}
