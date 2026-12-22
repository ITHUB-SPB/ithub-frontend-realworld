import classes from "./footer.module.css";

export function Footer() {
  return (
    <footer className={classes.footer}>
      <div className="container">
        <a href="/" className="logo-font">
          conduit
        </a>
        <span className={classes.attribution}>
          An interactive learning project. Code &amp; design licensed under MIT.
        </span>
      </div>
    </footer>
  );
}
