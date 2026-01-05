"use client";

import {
  HomeIcon,
  UsersIcon,
  MessageSquareIcon,
  BookmarkIcon,
  SettingsIcon,
  UserIcon,
  TrendingUpIcon,
  Sparkles,
  PlusCircle,
  Star,
  VideoIcon,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { UserAvatar } from "@/components/feed/user-avatar";
import { getInitials } from "@/lib/utils";
import { APP_NAME } from "@/config";
import { useAtomValue } from "jotai/react";
import { authAtom } from "@/atoms/auth";
import Link from "next/link";

const mainNavItems = [
  {
    title: "Home",
    url: "/",
    icon: HomeIcon,
    isActive: true,
  },
  {
    title: "Create Post",
    url: "/create",
    icon: PlusCircle,
  },
  {
    title: "AI Generator",
    url: "/generate",
    icon: Sparkles,
  },
  {
    title: "Taste Tracker",
    url: "/tracker",
    icon: Star,
  },
  {
    title: "Explore",
    url: "/explore",
    icon: TrendingUpIcon,
  },
  {
    title: "Live Sips",
    url: "/live",
    icon: VideoIcon,
    badge: 3,
  },
  {
    title: "Messages",
    url: "#",
    icon: MessageSquareIcon,
  },
  {
    title: "Friends",
    url: "/friends",
    icon: UsersIcon,
  },
  {
    title: "Bookmarks",
    url: "/bookmarks",
    icon: BookmarkIcon,
  },
];

const getSecondaryNavItems = (username?: string) => [
  {
    title: "Profile",
    url: `/profile/${username || ""}`,
    icon: UserIcon,
  },
  {
    title: "Settings",
    url: "/settings",
    icon: SettingsIcon,
  },
];

export function AppSidebar() {
  const auth = useAtomValue(authAtom);
  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex items-center gap-2 px-2 py-1">
          <span className="text-lg font-semibold">{APP_NAME}</span>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {/* Main Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={item.isActive}>
                    <Link href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        {/* Account Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel>Account</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {getSecondaryNavItems(auth?.username).map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <Link href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <div className="flex items-center gap-3 p-2" suppressHydrationWarning>
          <UserAvatar
            src={auth?.avatarURL}
            fallback={getInitials(auth?.displayName || "")}
            size="sm"
          />
          <div className="flex flex-col text-sm">
            <span className="font-medium">{auth?.displayName}</span>
            <span className="text-xs text-muted-foreground">{auth?.username}</span>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
