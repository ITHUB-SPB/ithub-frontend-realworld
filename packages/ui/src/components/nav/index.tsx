import type { ReactNode, ComponentProps } from "react";
import { Avatar } from "../article/avatar";
import "./nav.css";

export function NavLink({
  active = false,
  className = "",
  ...props
}: ComponentProps<"a"> & { active?: boolean }) {
  return (
    <a
      {...props}
      aria-current={active ? "page" : undefined}
      className={`nav-link ${active ? "active" : ""} ${className}`}
    />
  );
}
export function NavItem({
  href,
  label,
  isActive,
}: {
  href: string;
  label: ReactNode;
  isActive?: boolean;
}) {
  return (
    <li className="nav-item">
      <NavLink href={href} active={isActive}>
        {label}
      </NavLink>
    </li>
  );
}
export function NavbarBrand() {
  return (
    <a className="navbar-brand" href="/">
      conduit
    </a>
  );
}
type NavbarProps = {
  user: { username: string; image?: string | null } | null;
  pathname?: string;
  moderator?: boolean;
};
export default function Navbar({ user, pathname, moderator }: NavbarProps) {
  const profile = user && "/profile/" + encodeURIComponent(user.username);
  return (
    <nav className="navbar navbar-light" aria-label="Main navigation">
      <div className="container">
        <NavbarBrand />
        <ul className="nav navbar-nav">
          <NavItem href="/" label="Home" isActive={pathname === "/"} />
          {user && profile ? (
            <>
              <NavItem href="/editor" label="New Article" isActive={pathname === "/editor"} />
              <NavItem href="/settings" label="Settings" isActive={pathname === "/settings"} />
              {moderator && (
                <NavItem
                  href="/moderation"
                  label="Moderation"
                  isActive={pathname === "/moderation"}
                />
              )}
              <NavItem
                href={profile}
                isActive={pathname === profile}
                label={
                  <>
                    <Avatar image={user.image} className="user-pic" />
                    {user.username}
                  </>
                }
              />
            </>
          ) : (
            <>
              <NavItem href="/login" label="Sign in" isActive={pathname === "/login"} />
              <NavItem href="/register" label="Sign up" isActive={pathname === "/register"} />
            </>
          )}
        </ul>
      </div>
    </nav>
  );
}
