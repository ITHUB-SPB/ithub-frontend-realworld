import cn from "classnames";
import classes from "./nav.module.css";

type NavItemProps = {
  href: `/${string}`;
  label: React.ReactElement | string;
  isActive?: boolean;
};

export function NavItem({ href, label, isActive }: NavItemProps) {
  const linkClasses = cn("nav-link", classes["nav-link"], {
    active: isActive,
    [classes.active]: isActive,
  });

  return (
    <li className={`nav-item ${classes["nav-item"]}`}>
      <a className={linkClasses} href={href}>
        {label}
      </a>
    </li>
  );
}

type NavbarProps = {
  user: {
    username: string;
    image?: string | null;
  } | null;
};

export default function Navbar({ user }: NavbarProps) {
  return (
    <nav className={`navbar ${classes.navbar} ${classes["navbar-light"]}`}>
      <div className="container">
        <a className={`navbar-brand ${classes["navbar-brand"]}`} href="/">
          Realworld
        </a>
        <ul className={`${classes.nav} ${classes["navbar-nav"]} pull-xs-right`}>
          {!user ? (
            <>
              <NavItem href="/" label="Home" />
              <NavItem href="/login" label="Sign in" />
              <NavItem href="/register" label="Sign up" />
            </>
          ) : (
            <>
              <NavItem href="/" label="Home" />
              <NavItem
                href="/editor"
                label={
                  <>
                    <i className="ion-compose"></i> &nbsp;New Article
                  </>
                }
              />
              <NavItem
                href="/settings"
                label={
                  <>
                    <i className="ion-gear-a"></i> &nbsp;Settings
                  </>
                }
              />
              <NavItem
                href={`/profile/${encodeURIComponent(user.username)}`}
                label={
                  <>
                    <img
                      src={user.image || "/avatars/default-avatar.svg"}
                      alt=""
                      className={`user-pic ${classes["user-pic"]}`}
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
