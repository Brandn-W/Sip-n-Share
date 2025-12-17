import { User } from "@/types/user";
import { atomWithStorage } from "jotai/utils";

export const authAtom = atomWithStorage<User | null>("auth-user", null, undefined, {
  getOnInit: true,
});
