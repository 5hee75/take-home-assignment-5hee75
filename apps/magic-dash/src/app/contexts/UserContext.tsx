"use client";

import type { CurrentUserResponse } from "@/app/api/user/route";
import {
  createContext,
  useContext,
  useMemo,
  type ReactNode,
} from "react";

type CurrentUserState = CurrentUserResponse | null;

const UserContext = createContext<CurrentUserState>(null);

export function UserProvider({
  initialUser,
  children,
}: {
  initialUser: CurrentUserState;
  children: ReactNode;
}) {
  const value = useMemo(() => initialUser, [initialUser]);
  return (
    <UserContext.Provider value={value}>{children}</UserContext.Provider>
  );
}

export function useCurrentUser(): CurrentUserState {
  return useContext(UserContext);
}
