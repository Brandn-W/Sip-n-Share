"use client";

import CreatePostForm from "@/components/create-post";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/feed";

export default function CreateRoute() {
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
        <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background px-4">
          <SidebarTrigger />
          <div>
            <h1 className="text-xl font-bold">Create Post</h1>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-4">
          <CreatePostForm />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}