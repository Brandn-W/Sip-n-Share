"use client";

import { useState } from "react";
import { UserAvatar } from "@/components/feed/user-avatar";
import { Button } from "@/components/ui/button";
import { EditProfileDialog } from "./edit-profile-dialog";
import { FollowButton } from "./follow-button";
import { getInitials } from "@/lib/utils";
import { UserProfile, UserStats } from "@/lib/api/profile";
import { useRouter } from "next/navigation";

interface ProfileHeaderProps {
  profile: UserProfile;
  stats?: UserStats;
  isOwnProfile: boolean;
  viewerUsername: string;
}

export function ProfileHeader({
  profile,
  stats,
  isOwnProfile,
  viewerUsername,
}: ProfileHeaderProps) {
  const [showEditDialog, setShowEditDialog] = useState(false);
  const router = useRouter();

  return (
    <div className="flex flex-col gap-4">
      {/* Avatar and name row */}
      <div className="flex items-start gap-4">
        <UserAvatar
          src={profile.avatarURL}
          fallback={getInitials(profile.displayName)}
          size="lg"
          className="size-20"
        />
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{profile.displayName}</h1>
          <p className="text-muted-foreground">@{profile.username}</p>
        </div>
        <div className="flex gap-2">
          {isOwnProfile ? (
            <>
              <Button onClick={() => setShowEditDialog(true)}>
                Edit Profile
              </Button>
              <Button onClick={() => router.push("/create")}>
                Create Post
              </Button>
            </>
          ) : (
            <FollowButton
              viewerUsername={viewerUsername}
              profileUsername={profile.username}
            />
          )}
        </div>
      </div>

      {/* Bio */}
      {profile.bio && (
        <p className="text-sm">{profile.bio}</p>
      )}

      {/* Stats */}
      {stats && (
        <div className="flex gap-6 text-sm">
          <div>
            <span className="font-semibold">{stats.followerCount}</span>
            <span className="text-muted-foreground ml-1">Followers</span>
          </div>
          <div>
            <span className="font-semibold">{stats.followingCount}</span>
            <span className="text-muted-foreground ml-1">Following</span>
          </div>
        </div>
      )}

      {isOwnProfile && (
        <EditProfileDialog
          profile={profile}
          open={showEditDialog}
          onOpenChange={setShowEditDialog}
        />
      )}
    </div>
  );
}
