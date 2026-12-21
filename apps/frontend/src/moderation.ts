import type { ModerationUser, User, UserRole } from "@repo/contract";

export function canModerate(role: UserRole | undefined) {
  return role === "moderator" || role === "superadmin";
}

export function canChangeBan(user: User, target: ModerationUser) {
  return (
    user.email !== target.email &&
    (user.role === "superadmin" || (user.role === "moderator" && target.role === "author"))
  );
}
