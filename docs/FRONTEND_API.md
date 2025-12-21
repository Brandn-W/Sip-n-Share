# Frontend API Documentation

This document explains the important setups, patterns, and architecture of the frontend application.

## Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [React Query Setup](#react-query-setup)
4. [State Management](#state-management)
5. [API Patterns](#api-patterns)
6. [Routing & Navigation](#routing--navigation)
7. [UI Components](#ui-components)
8. [Configuration](#configuration)
9. [Common Patterns](#common-patterns)

---

## Overview

The frontend is built with:
- **Next.js 16** (App Router)
- **React 19**
- **TypeScript**
- **Tailwind CSS** for styling
- **Jotai** for state management
- **TanStack React Query** for server state management
- **Radix UI** for accessible components
- **Sonner** for toast notifications

---

## Authentication

### Auth Atom (Jotai)

Authentication state is managed using Jotai's `atomWithStorage`, which persists user data to localStorage.

**Location:** `frontend/atoms/auth.ts`

```typescript
export const authAtom = atomWithStorage<User | null>("auth-user", null, undefined, {
  getOnInit: true,
});
```

**Key Features:**
- Persists to localStorage with key `"auth-user"`
- Automatically hydrates on app initialization
- Type-safe with `User | null`

### Using Auth State

```typescript
// Read
const user = useAtomValue(aAtom);

// Update
const setAuth = useSetAtom(authAtom);
setAuth(userData); // Login
setAuth(null);     // Logout
```

### Require Auth Hook

Protect pages using `useRequireAuth()` hook. Redirects to `/login` if not authenticated.

**Location:** `frontend/hooks/use-require-auth.ts`

```typescript
export default function ProtectedPage() {
  useRequireAuth();
  return <div>Protected content</div>;
}
```

---

## React Query Setup

### Provider Configuration

**Location:** `frontend/providers/react-query-provider.tsx`

React Query is configured globally via `ReactQueryProvider` in `app/layout.tsx`. Devtools are included in development mode.

### Query Client Configuration

**Location:** `frontend/lib/react-query.ts`

**Key Settings:**
- `staleTime`: 5 minutes
- `gcTime`: 10 minutes
- `retry`: 1
- `refetchOnWindowFocus`: Only in production

### Query Keys

Centralized in `frontend/providers/react-query-provider.tsx`:

```typescript
export const queryKeys = {
  feed: {
    all: ["feed"] as const,
    list: (limit: number, searchQuery: string) =>
      [...queryKeys.feed.all, limit, searchQuery] as const,
  },
};
```

### Custom Query Hooks

Create reusable hooks in `frontend/hooks/` using `useQuery` or `useInfiniteQuery`. See `use-feed-query.ts` for example.

---

## State Management

### Jotai Atoms

Jotai is used for client-side state management, particularly authentication.

**Key Atoms:**
- `authAtom` - Stores current user data, persists to localStorage

**Usage:**
```typescript
import { useAtom, useAtomValue, useSetAtom } from "jotai/react";
const [value, setValue] = useAtom(myAtom);
const value = useAtomValue(myAtom);
const setValue = useSetAtom(myAtom);
```

---

## API Patterns

### Next.js Mock API Routes

Mock API routes are located in `frontend/app/api/` directory.

**Structure:**
```
app/api/
  user/
    login/route.ts
    logout/route.ts
    register/route.ts
  feed/route.ts
```

**Response Format:**
```typescript
{
  result: boolean,
  msg: string,
  body?: any
}
```

### Fetching from API Routes

API functions should be in `lib/api/` directory. Use React Query hooks for data fetching.

**Configuration:** `frontend/config/index.ts`
- `BACKEND_URL` - Backend API URL (Azure Functions)
- `MOCK_API_URL` - Mock API URL (Next.js routes)

---

## Routing & Navigation

### App Router Structure

```
app/
  (auth)/          # Route group
    login/page.tsx
  api/             # API routes
  settings/page.tsx
  page.tsx          # Home page (/)
```

### Navigation

- Use `Link` from `next/link` for declarative navigation
- Use `useRouter` from `next/navigation` for programmatic navigation
- Use `useRequireAuth()` hook for protected routes

---

## UI Components

### Component Library

Uses **Radix UI** primitives with Tailwind CSS styling.

**Common Components:**
- `Button`, `Card`, `Dialog`, `Sidebar` - `@/components/ui/*`
- `Toaster` - `@/components/ui/sonner` (toast notifications)

### Toast Notifications

```typescript
import { toast } from "sonner";
toast.success("Success");
toast.error("Error");
toast.info("Info");
```

---

## Configuration

### TypeScript

**Location:** `frontend/tsconfig.json`
- Path aliases: `@/*` maps to `./*`
- Strict mode enabled

### Next.js

**Location:** `frontend/next.config.ts`
- Standalone output mode
- Turbopack support

### Environment Variables

Create `.env.local`:
```bash
NEXT_PUBLIC_BACKEND_URL=http://localhost:7071
NEXT_PUBLIC_MOCK_API_URL=http://localhost:3000/api
```

---

## Common Patterns

### Protected Page Layout

```typescript
"use client";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/feed";

export default function MyPage() {
  useRequireAuth();
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        {/* Page content */}
      </SidebarInset>
    </SidebarProvider>
  );
}
```

### Form Handling

Use `toast` for feedback. Check `data.result` for success/error. Handle loading states.

### Infinite Scroll

Use `useInfiniteQuery` with `useIntersectionObserver` hook. See `use-feed-query.ts` for example.

---

## Best Practices

1. **Always use `useRequireAuth()`** for protected pages
2. **Use React Query** for server state, Jotai for client state
3. **Follow consistent API response format** (`result`, `msg`, `body`)
4. **Use TypeScript types** for all API responses
5. **Handle loading and error states** in UI components
6. **Use toast notifications** for user feedback
7. **Centralize query keys** for React Query
8. **Use path aliases** (`@/*`) for imports
9. **Keep API functions** in `lib/api/` directory
10. **Create custom hooks** for reusable query logic
