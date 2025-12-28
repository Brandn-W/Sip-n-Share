"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { getFollowStatus, followUser, unfollowUser } from "@/lib/api/profile";
import { queryKeys } from "@/providers/react-query-provider";
import { toast } from "sonner";
import { Loader2, UserPlus, UserCheck } from "lucide-react";

interface FollowButtonProps {
  viewerUsername: string;
  profileUsername: string;
}

export function FollowButton({
  viewerUsername,
  profileUsername,
}: FollowButtonProps) {
  const queryClient = useQueryClient();

  const { data: isFollowing, isLoading } = useQuery({
    queryKey: queryKeys.profile.followStatus(viewerUsername, profileUsername),
    queryFn: () => getFollowStatus(viewerUsername, profileUsername),
    enabled: !!viewerUsername && !!profileUsername,
  });

  const { mutate: toggleFollow, isPending } = useMutation({
    mutationFn: async () => {
      if (isFollowing) {
        await unfollowUser(viewerUsername, profileUsername);
      } else {
        await followUser(viewerUsername, profileUsername);
      }
    },
    onMutate: async () => {
      // Optimistic update
      await queryClient.cancelQueries({
        queryKey: queryKeys.profile.followStatus(viewerUsername, profileUsername),
      });

      const previousValue = queryClient.getQueryData(
        queryKeys.profile.followStatus(viewerUsername, profileUsername)
      );

      queryClient.setQueryData(
        queryKeys.profile.followStatus(viewerUsername, profileUsername),
        !isFollowing
      );

      return { previousValue };
    },
    onError: (error, _, context) => {
      // Rollback on error
      queryClient.setQueryData(
        queryKeys.profile.followStatus(viewerUsername, profileUsername),
        context?.previousValue
      );
      toast.error(error instanceof Error ? error.message : "Failed to update follow status");
    },
    onSuccess: () => {
      // Invalidate stats to update follower count
      queryClient.invalidateQueries({
        queryKey: queryKeys.profile.stats(profileUsername),
      });
      toast.success(isFollowing ? "Unfollowed successfully" : "Followed successfully");
    },
  });

  if (isLoading) {
    return (
      <Button disabled>
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading
      </Button>
    );
  }

  return (
    <Button
      variant={isFollowing ? "outline" : "default"}
      onClick={() => toggleFollow()}
      disabled={isPending}
    >
      {isPending ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : isFollowing ? (
        <UserCheck className="mr-2 h-4 w-4" />
      ) : (
        <UserPlus className="mr-2 h-4 w-4" />
      )}
      {isFollowing ? "Following" : "Follow"}
    </Button>
  );
}
