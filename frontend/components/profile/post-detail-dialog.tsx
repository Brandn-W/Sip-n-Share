"use client";

import { PostData } from "@/types/social-feed";
import { getTranslatedText } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import Image from "next/image";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAtomValue } from "jotai";
import { preferredLanguageAtom } from "@/atoms/language";

interface PostDetailDialogProps {
  post: PostData;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PostDetailDialog({ post, open, onOpenChange }: PostDetailDialogProps) {
  const preferredLanguage = useAtomValue(preferredLanguageAtom);
  const title = getTranslatedText(post.title, preferredLanguage);
  const content = post.content ? getTranslatedText(post.content, preferredLanguage) : "";
  const imageUrl = post.images && post.images.length > 0 ? post.images[0] : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0">
        <div className="grid md:grid-cols-2 h-full">
          {/* Image section */}
          {imageUrl && (
            <div className="relative bg-black min-h-[300px] md:min-h-[500px]">
              <Image src={imageUrl} alt={title} fill className="object-contain" sizes="(max-width: 768px) 100vw, 50vw" />
            </div>
          )}

          {/* Content section */}
          <div className={`flex flex-col ${!imageUrl ? "md:col-span-2" : ""}`}>
            <DialogHeader className="p-4 border-b">
              <DialogTitle className="text-xl">{title}</DialogTitle>
            </DialogHeader>

            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {/* Content/Description */}
                {content && (
                  <div>
                    <h3 className="text-sm font-semibold mb-2">Description</h3>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">{content}</p>
                  </div>
                )}

                {/* Ingredients */}
                {post.ingredients && post.ingredients.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold mb-2">Ingredients</h3>
                    <ul className="space-y-1">
                      {post.ingredients.map((ingredient, index) => (
                        <li key={index} className="text-sm text-muted-foreground">
                          • {getTranslatedText(ingredient.name, preferredLanguage)}
                          {ingredient.quantity && ` - ${ingredient.quantity}`}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Instructions */}
                {post.instructions && post.instructions.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold mb-2">Instructions</h3>
                    <ol className="space-y-2">
                      {post.instructions.map((instruction, index) => (
                        <li key={index} className="text-sm text-muted-foreground">
                          <span className="font-medium">{index + 1}.</span> {getTranslatedText(instruction, preferredLanguage)}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {/* Post metadata */}
                <div className="pt-4 border-t text-xs text-muted-foreground">
                  <p>Posted by @{post.username}</p>
                  <p className="mt-1">{post.createdAt}</p>
                </div>
              </div>
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
