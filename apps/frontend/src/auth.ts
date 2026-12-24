import { User } from "@repo/contract";
import { redirect } from "@tanstack/react-router";
import api from "./api/client";
import { ApiError } from "./api/fetcher";
const key = "jwtToken";
type AuthState = "authenticated" | "unauthenticated" | "unavailable" | "loading";
let state: AuthState = "loading";
let current: User | null = null;
export function setSession(user: User | null) {
  current = user;
  if (user) localStorage.setItem(key, user.token);
  else localStorage.removeItem(key);
  state = user ? "authenticated" : "unauthenticated";
}
export async function restoreSession() {
  const token = localStorage.getItem(key);
  if (!token) setSession(null);
  else if (current?.token !== token) {
    try {
      const result = await api.auth.me(token);
      if (localStorage.getItem(key) === token)
        setSession(User.parse({ ...result.user, token, role: roleId(result.user.role) }));
    } catch (error) {
      if (localStorage.getItem(key) === token) {
        current = null;
        if (error instanceof ApiError && [400, 401, 403, 404].includes(error.status))
          setSession(null);
        else state = "unavailable";
      }
    }
  }
  return { user: current, authState: state };
}
export function requireUser({ context }: { context: { user: User | null } }) {
  if (!context.user) throw redirect({ to: "/login" });
  return { user: context.user };
}
function roleId(role: unknown) {
  if (typeof role === "object" && role && "id" in role) return role.id;
  return role ?? "author";
}
export function canModerate(user: User | null) {
  const role = roleId(user?.role);
  return role === "moderator" || role === "superadmin";
}
declare global {
  interface Window {
    __conduit_debug__: {
      getToken: () => string | null;
      getCurrentUser: () => (User & { bio: string | null; image: string | null }) | null;
      getAuthState: () => AuthState;
    };
  }
}
window.__conduit_debug__ = {
  getToken: () => localStorage.getItem(key),
  getAuthState: () => state,
  getCurrentUser: () =>
    current && { ...current, bio: current.bio ?? null, image: current.image ?? null },
};
