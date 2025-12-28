"use client";

import { useState, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSetAtom } from "jotai";
import { authAtom } from "@/atoms/auth";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { UserAvatar } from "@/components/feed/user-avatar";
import { updateUserProfile, UserProfile } from "@/lib/api/profile";
import { queryKeys } from "@/providers/react-query-provider";
import { fileToBase64, parseBase64DataUrl, getInitials } from "@/lib/utils";
import { toast } from "sonner";
import { Loader2, Upload } from "lucide-react";

interface EditProfileDialogProps {
  profile: UserProfile;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditProfileDialog({
  profile,
  open,
  onOpenChange,
}: EditProfileDialogProps) {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [bio, setBio] = useState(profile.bio);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  const setAuth = useSetAtom(authAtom);

  const { mutate: updateProfile, isPending } = useMutation({
    mutationFn: async () => {
      const updateData: {
        username: string;
        displayName?: string;
        bio?: string;
        avatar?: { data: string; contentType: string };
      } = {
        username: profile.username,
        displayName: displayName.trim() || undefined,
        bio: bio.trim() || undefined,
      };

      if (avatarFile) {
        const base64 = await fileToBase64(avatarFile);
        const { data, contentType } = parseBase64DataUrl(base64);
        updateData.avatar = { data, contentType };
      }

      await updateUserProfile(updateData);
    },
    onSuccess: () => {
      toast.success("Profile updated successfully");

      // Invalidate queries to refetch profile data
      queryClient.invalidateQueries({
        queryKey: queryKeys.profile.detail(profile.username),
      });

      // Update auth atom with new data
      setAuth((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          displayName: displayName.trim() || prev.displayName,
          bio: bio.trim() || prev.bio,
          // Note: avatarURL will be updated when profile refetches
        };
      });

      onOpenChange(false);
      resetForm();
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Failed to update profile");
    },
  });

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be less than 5MB");
      return;
    }

    setAvatarFile(file);
    const preview = await fileToBase64(file);
    setAvatarPreview(preview);
  };

  const resetForm = () => {
    setDisplayName(profile.displayName);
    setBio(profile.bio);
    setAvatarPreview(null);
    setAvatarFile(null);
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) resetForm();
    onOpenChange(open);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Profile</DialogTitle>
          <DialogDescription>
            Update your profile information
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Avatar upload */}
          <div className="flex items-center gap-4">
            <UserAvatar
              src={avatarPreview || profile.avatarURL}
              fallback={getInitials(displayName)}
              size="lg"
              className="size-20"
            />
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="mr-2 h-4 w-4" />
                Change Avatar
              </Button>
              <p className="text-xs text-muted-foreground mt-1">
                JPG, PNG, GIF, or WEBP (max 5MB)
              </p>
            </div>
          </div>

          {/* Display name */}
          <div className="space-y-2">
            <Label htmlFor="displayName">Display Name</Label>
            <Input
              id="displayName"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your display name"
            />
          </div>

          {/* Bio */}
          <div className="space-y-2">
            <Label htmlFor="bio">Bio</Label>
            <Textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell us about yourself"
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={() => updateProfile()}
            disabled={isPending}
          >
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
