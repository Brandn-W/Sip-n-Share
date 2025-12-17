"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAtomValue } from "jotai/react";
import { authAtom } from "@/atoms/auth";

export function useRequireAuth() {
  const user = useAtomValue(authAtom);
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push("/login");
    }
  }, [user, router]);
}
