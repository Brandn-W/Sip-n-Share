"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAtomValue } from "jotai/react";
import { authAtom } from "@/atoms/auth";
import { User } from "@/types/user";

export function useRequireAuth() {
  const user = useAtomValue(authAtom);
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push("/login");
    }
  }, [user, router]);
  return { user: user as unknown as User };
}
