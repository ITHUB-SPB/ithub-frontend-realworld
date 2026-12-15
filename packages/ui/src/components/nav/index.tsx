import classes from "./nav.module.css";
import cn from "classnames";

type NavItemProps = {
  href: `/${string}`;
  label: React.ReactElement | string;
  isActive?: boolean;
};

export function NavItem({ href, label, isActive }: NavItemProps) {
  const LinkClasses = cn(classes[`nav-link  `], { [classes.active]: isActive });
  return (
    <li className={classes["nav-item"]}>
      <a className={LinkClasses} href={href}>
        {label}
      </a>
    </li>
  );
}

type NavbarProps = {
  user: {
    username: string;
    image?: string;
  } | null;
};

export default function Navbar({ user }: NavbarProps) {
  return (
    <nav className={`${classes.navbar} ${classes["navbar-light"]} `}>
      <div className="container"></div>
      <a className={classes["navbar-brand"]} href="/">
        Realworld
      </a>
      <ul className={`${classes.nav} ${classes["navbar-nav"]} pull-xs-right`}>
        {!user ? (
          <>
            <NavItem href="/" label="home" />
            <NavItem href="/login" label="sign in " />
            <NavItem href="/register" label="sign up" />
          </>
        ) : (
          <>
            <NavItem href="/" label="home" />
            <NavItem
              href="/editor"
              label={
                <>
                  <i className="ion-compose"></i>&nbsp;New Article
                </>
              }
            />
            <NavItem
              href="/settings"
              label={
                <>
                  <i className="ion-gear-a"></i>&nbsp;Settings
                </>
              }
            />
            <NavItem
              href={`/profile/${user.username}`}
              label={
                <>
                  <img
                    src={user.image ?? "/avatars/loadbearinghatsunemiku.png"}
                    className={classes["user-pic"]}
                  />
                  Eric Simons
                </>
              }
            />
          </>
        )}
      </ul>
    </nav>
  );
}

{
  /* 
<nav class="navbar navbar-light">
  <div class="container">
    <a class="navbar-brand" href="/">conduit</a>
    <ul class="nav navbar-nav pull-xs-right">
      <li class="nav-item">
        <!-- Add "active" class when you're on that page" -->
        <a class="nav-link active" href="/">Home</a>
      </li>
      <li class="nav-item">
        <a class="nav-link" href="/login">Sign in</a>
      </li>
      <li class="nav-item">
        <a class="nav-link" href="/register">Sign up</a>
      </li>
    </ul>
  </div>
</nav>


<nav class="navbar navbar-light">
  <div class="container">
    <a class="navbar-brand" href="/">conduit</a>
    <ul class="nav navbar-nav pull-xs-right">
      <li class="nav-item">
        <!-- Add "active" class when you're on that page" -->
        <a class="nav-link active" href="/">Home</a>
      </li>
      <li class="nav-item">
        <a class="nav-link" href="/editor"> <i class="ion-compose"></i>&nbsp;New Article </a>
      </li>
      <li class="nav-item">
        <a class="nav-link" href="/settings"> <i class="ion-gear-a"></i>&nbsp;Settings </a>
      </li>
      <li class="nav-item">
        <a class="nav-link" href="/profile/eric-simons">
          <img src="" class="user-pic" />
          Eric Simons
        </a>
      </li>
    </ul>
  </div>
</nav> 
*/
}
