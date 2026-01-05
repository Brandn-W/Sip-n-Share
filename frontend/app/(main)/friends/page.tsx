"use client";

import { useState, useEffect } from "react";
import { SearchBar } from "@/components/feed";
import { Loader2 } from "lucide-react";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { useAtomValue } from "jotai";
import { authAtom } from "@/atoms/auth";
import { searchUsers, toggleFollowUser, User } from "@/lib/api/users";
import { UserCard } from "@/components/ui/usercard";

export default function FriendsPage() {
  useRequireAuth();
  const auth = useAtomValue(authAtom);
  const currentUsername = auth?.username || "";

  const [users, setUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [displayedTitle, setDisplayedTitle] = useState("Your Friends");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadUsers = async () => {
      if (!currentUsername) return;

      try {
        setIsLoading(true);
        setError(null);

        const data = await searchUsers(searchQuery, currentUsername);

        setUsers(data);
        setDisplayedTitle(searchQuery ? "Find Friends" : "Your Friends");
      } catch (err) {
        console.error(err);
        setError("Failed to load users. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    const timeoutId = setTimeout(() => {
      loadUsers();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchQuery, currentUsername]);

  const handleFollow = async (targetUser: User) => {
    const newIsFollowing = !targetUser.isFollowing;

    setUsers((currentList) =>
      currentList.map((u) =>
        u.username === targetUser.username ? { ...u, isFollowing: newIsFollowing } : u
      )
    );

    try {
      await toggleFollowUser(targetUser.username, currentUsername, newIsFollowing);
    } catch (error) {
      console.error("Follow failed, rolling back", error);
      setUsers((currentList) =>
        currentList.map((u) =>
          u.username === targetUser.username ? { ...u, isFollowing: !newIsFollowing } : u
        )
      );
    }
  };

  return (
    <>
      <div className="flex h-14 items-center gap-4 px-4 border-b bg-background sticky top-0 z-10">
        <SearchBar
          placeholder="Search for users..."
          value={searchQuery}
          onChange={setSearchQuery}
          className="flex-1"
        />
      </div>

      <main className="flex-1 overflow-auto p-4">
        <div className="mx-auto max-w-4xl">
          <h1 className="mb-6 text-2xl font-bold">{displayedTitle}</h1>

          {error && (
            <div className="p-4 mb-4 text-red-500 bg-red-50 rounded-lg border border-red-200">
              {error}
            </div>
          )}

          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          )}

          {!isLoading && !error && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {users.map((user) => (
                  <UserCard
                    key={user.id}
                    displayName={user.displayName!}
                    username={user.username}
                    isFollowing={user.isFollowing}
                    bio={user.bio}
                    avatarUrl={user.avatarURL}
                    onToggleFollow={() => handleFollow(user)}
                  />
                ))}
              </div>

              {users.length === 0 && (
                <div className="py-12 text-center text-muted-foreground">
                  <p>
                    {searchQuery
                      ? `No users found matching "${searchQuery}"`
                      : "You are not following anyone yet."}
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}
