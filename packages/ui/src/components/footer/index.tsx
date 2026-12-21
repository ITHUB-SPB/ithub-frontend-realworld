import classes from "./footer.module.css";

export function Footer() {
  return (
    <footer className={classes.footer}>
      <div className="container">
        <a className="logo-font" href="/">
          Realworld
        </a>
        <span className={`attribution ${classes.attribution}`}>
          An interactive learning project. Code &amp; design licensed under MIT.
        </span>
      </div>
    </footer>
  );
}
