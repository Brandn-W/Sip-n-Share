"use client";

import { useState } from "react";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar, SearchBar, Feed } from "@/components/feed";
import { PostData } from "@/types/social-feed";
import { useRequireAuth } from "@/hooks/use-require-auth";

const samplePosts: PostData[] = [
  {
    id: "1",
    author: {
      name: "Sarah Johnson",
      avatar: "https://github.com/shadcn.png",
    },
    content:
      "Just finished an amazing hike in the mountains! The views were absolutely breathtaking. Nature has a way of making all your worries disappear. 🏔️ #hiking #nature #adventure",
    likes: 42,
    timestamp: "2 hours ago",
    comments: [
      {
        id: "c1",
        author: {
          name: "Mike Chen",
          avatar: "https://github.com/shadcn.png",
        },
        content: "Wow, that looks incredible! Where is this?",
        likes: 5,
        timestamp: "1 hour ago",
        replies: [
          {
            id: "c1-r1",
            author: {
              name: "Sarah Johnson",
            },
            content: "Thanks! This is at Rocky Mountain National Park. Highly recommend visiting!",
            likes: 2,
            timestamp: "45 min ago",
            replies: [
              {
                id: "c1-r2",
                author: {
                  name: "Sarah Johnson",
                },
                content:
                  "Thanks! This is at Rocky Mountain National Park. Highly recommend visiting!",
                likes: 2,
                timestamp: "45 min ago",
                replies: [
                  {
                    id: "c1-r3",
                    author: {
                      name: "Sarah Johnson",
                    },
                    content: "I'm going to visit this place next week! 🤩",
                    likes: 1,
                    timestamp: "10 min ago",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "c2",
        author: {
          name: "Emma Davis",
        },
        content: "I need to get out more! This is inspiring 🌲",
        likes: 3,
        timestamp: "30 min ago",
      },
    ],
  },
  {
    id: "2",
    author: {
      name: "Alex Rivera",
    },
    content:
      "Working on a new coding project this weekend. Building a social media app with Next.js and it's coming along nicely! Any tips for optimizing React performance? 💻",
    likes: 28,
    timestamp: "5 hours ago",
    comments: [
      {
        id: "c3",
        author: {
          name: "Tech Guru",
        },
        content:
          "Use React.memo for expensive components and consider virtualization for long lists!",
        likes: 12,
        timestamp: "4 hours ago",
      },
    ],
  },
  {
    id: "3",
    author: {
      name: "Jordan Lee",
      avatar: "https://github.com/shadcn.png",
    },
    content:
      "Coffee + good book + rainy day = perfect Sunday afternoon ☕📚 What are you all reading these days?",
    likes: 156,
    timestamp: "1 day ago",
    comments: [
      {
        id: "c4",
        author: {
          name: "Book Lover",
          avatar: "https://github.com/shadcn.png",
        },
        content: "Currently reading 'Project Hail Mary' by Andy Weir. Highly recommend!",
        likes: 8,
        timestamp: "20 hours ago",
      },
      {
        id: "c5",
        author: {
          name: "Avid Reader",
          avatar: "https://github.com/shadcn.png",
        },
        content: "The perfect vibe! I'm re-reading The Lord of the Rings trilogy.",
        likes: 6,
        timestamp: "18 hours ago",
      },
      {
        id: "c6",
        author: {
          name: "Page Turner",
          avatar: "https://github.com/shadcn.png",
        },
        content: "This is so cozy! ☕",
        likes: 4,
        timestamp: "12 hours ago",
      },
    ],
  },
];

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [posts] = useState<PostData[]>(samplePosts);
  useRequireAuth();

  const filteredPosts = posts.filter(
    (post) =>
      post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.author.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handlePostLike = (postId: string) => {
    console.log("Liked post:", postId);
  };

  const handlePostComment = (postId: string) => {
    console.log("Opened comments for post:", postId);
  };

  const handleCommentLike = (commentId: string) => {
    console.log("Liked comment:", commentId);
  };

  const handleCommentReply = (commentId: string) => {
    console.log("Replying to comment:", commentId);
  };

  return (
    <SidebarProvider>
      <AppSidebar
        user={{
          name: "John Doe",
          email: "john.doe@example.com",
          avatar: "https://github.com/shadcn.png",
        }}
      />
      <SidebarInset>
        {/* Header with search bar */}
        <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background px-4">
          <SidebarTrigger />
          <SearchBar
            placeholder="Search posts..."
            value={searchQuery}
            onChange={setSearchQuery}
            className="flex-1"
          />
        </header>

        {/* Main content - Feed */}
        <main className="flex-1 overflow-auto p-4">
          <div className="mx-auto max-w-2xl">
            <h1 className="mb-6 text-2xl font-bold">Your Feed</h1>
            <Feed
              posts={filteredPosts}
              onPostLike={handlePostLike}
              onPostComment={handlePostComment}
              onCommentLike={handleCommentLike}
              onCommentReply={handleCommentReply}
            />
            {filteredPosts.length === 0 && (
              <div className="py-12 text-center text-muted-foreground">
                <p>No posts found matching your search.</p>
              </div>
            )}
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
