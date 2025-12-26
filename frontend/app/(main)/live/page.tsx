import { LiveChat } from "@/components/video-chat";

export default function LivePage() {
  return (
    <div className="container mx-auto py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Live Video Chat</h1>
        <p className="text-muted-foreground mt-2">
          Join a room to start video chatting with others
        </p>
      </div>
      <LiveChat />
    </div>
  );
}
