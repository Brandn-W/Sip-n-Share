"use client";

import CreatePostForm from "@/components/create-post";

export default function CreateRoute() {
  return (
    <>
      <div className="flex h-14 items-center gap-4 px-4">
        <h1 className="text-xl font-bold">Create Post</h1>
      </div>

      <main className="flex-1 overflow-auto p-4">
        <CreatePostForm />
      </main>
    </>
  );
}
