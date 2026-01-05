import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

interface UserCardProps {
  username: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  isFollowing: boolean;
  onToggleFollow: () => void;
}

export function UserCard({
  username,
  displayName,
  avatarUrl,
  bio,
  isFollowing,
  onToggleFollow,
}: UserCardProps) {
  return (
    <div className="flex flex-row items-center justify-between p-3 rounded-lg border bg-card text-card-foreground shadow-sm w-full">
      <div className="flex items-center gap-3 overflow-hidden">
        <Avatar className="h-10 w-10 border shrink-0">
          <AvatarImage src={avatarUrl} alt={displayName} className="object-cover" />
          <AvatarFallback>{displayName.slice(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col overflow-hidden text-left">
          <span className="font-semibold truncate text-sm leading-tight">{displayName}</span>
          <span className="text-xs text-muted-foreground truncate leading-tight">{`Username: @${username}`}</span>
          <span className="text-xs text-muted-foreground truncate leading-tight">{`Bio: ${bio || "User has no bio"}`}</span>
        </div>
      </div>

      <Button
        variant={isFollowing ? "secondary" : "default"}
        size="sm"
        onClick={onToggleFollow}
        className={`ml-4 shrink-0 h-8 px-3 text-xs ${isFollowing ? "bg-gray-500 text-gray-900 hover:bg-gray-400" : "bg-blue-600 text-white hover:bg-blue-700"}`}
      >
        {isFollowing ? "Following" : "Follow"}
      </Button>
    </div>
  );
}
