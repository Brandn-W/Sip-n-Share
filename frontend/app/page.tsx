"use client";

import { LiveChat } from "@/components/video-chat";

export default function Home() {
  return (
    <main className="min-h-screen p-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Communication Rooms</h1>
        </div>

        <LiveChat />
      </div>
    </main>
  );
}
