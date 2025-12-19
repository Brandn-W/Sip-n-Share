"use client";

import {
  HomeIcon,
  UsersIcon,
  BellIcon,
  MessageSquareIcon,
  BookmarkIcon,
  SettingsIcon,
  UserIcon,
  TrendingUpIcon,
  Sparkles,
  PlusCircle,
  Star,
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
import { UserAvatar } from "./user-avatar";
import { getInitials } from "@/lib/utils";
import { APP_NAME } from "@/config";
import { UserData } from "@/types/social-feed";
import { useAtomValue } from "jotai/react";
import { authAtom } from "@/atoms/auth";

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
    url: "#",
    icon: TrendingUpIcon,
  },
  {
    title: "Notifications",
    url: "#",
    icon: BellIcon,
    badge: 3,
  },
  {
    title: "Messages",
    url: "#",
    icon: MessageSquareIcon,
  },
  {
    title: "Friends",
    url: "#",
    icon: UsersIcon,
  },
  {
    title: "Bookmarks",
    url: "#",
    icon: BookmarkIcon,
  },
];

const secondaryNavItems = [
  {
    title: "Profile",
    url: "#",
    icon: UserIcon,
  },
  {
    title: "Settings",
    url: "#",
    icon: SettingsIcon,
  },
];

interface AppSidebarProps {
  user?: UserData;
}

export function AppSidebar({ user }: AppSidebarProps) {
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
                    <a href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </a>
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
              {secondaryNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <a href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <div className="flex items-center gap-3 p-2">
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
