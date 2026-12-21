import cn from "classnames";
import defaultAvatar from "../default-avatar.svg?no-inline";
import classes from "./nav.module.css";

type NavLinkProps = {
  href: string;
  label: React.ReactNode;
  isActive?: boolean;
};

export function NavLink({ href, label, isActive }: NavLinkProps) {
  return (
    <a
      className={cn("nav-link", classes["nav-link"], {
        active: isActive,
        [classes.active]: isActive,
      })}
      href={href}
      aria-current={isActive ? "page" : undefined}
    >
      {label}
    </a>
  );
}

export function NavItem(props: NavLinkProps) {
  return (
    <li className={cn("nav-item", classes["nav-item"])}>
      <NavLink {...props} />
    </li>
  );
}

type NavbarBrandProps = {
  href?: string;
  label?: string;
};

export function NavbarBrand({ href = "/", label = "Realworld" }: NavbarBrandProps) {
  return (
    <a className={cn("navbar-brand", classes["navbar-brand"])} href={href}>
      {label}
    </a>
  );
}

type NavbarProps = {
  user: {
    username: string;
    image?: string | null;
  } | null;
  activeHref?: string;
  children?: React.ReactNode;
};

export default function Navbar({ user, activeHref, children }: NavbarProps) {
  const profileHref = `/profile/${encodeURIComponent(user?.username ?? "")}`;

  return (
    <nav className={cn("navbar navbar-light", classes.navbar, classes["navbar-light"])}>
      <div className={cn("container", classes.container)}>
        <NavbarBrand />
        <ul className={cn("nav navbar-nav pull-xs-right", classes.nav, classes["navbar-nav"])}>
          <NavItem href="/" label="Home" isActive={activeHref === "/"} />
          {!user ? (
            <>
              <NavItem href="/login" label="Sign in" isActive={activeHref === "/login"} />
              <NavItem href="/register" label="Sign up" isActive={activeHref === "/register"} />
            </>
          ) : (
            <>
              <NavItem
                href="/editor"
                isActive={activeHref === "/editor"}
                label={
                  <>
                    <i className="ion-compose"></i> &nbsp;New Article
                  </>
                }
              />
              <NavItem
                href="/settings"
                isActive={activeHref === "/settings"}
                label={
                  <>
                    <i className="ion-gear-a"></i> &nbsp;Settings
                  </>
                }
              />
              {children}
              <NavItem
                href={profileHref}
                isActive={activeHref === profileHref}
                label={
                  <>
                    <img
                      src={user.image || defaultAvatar}
                      className={cn("user-pic", classes["user-pic"])}
                      alt=""
                    />
                    {user.username}
                  </>
                }
              />
            </>
          )}
        </ul>
      </div>
    </nav>
  );
}
