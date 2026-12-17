import classes from "./footer.module.css";

export const Footer = () => {
  return (
    <footer>
      <div className={classes.footer}>
        <a href="/" className={classes["logo-font"]}>
          conduit
        </a>
        <span className={classes["attribution"]}>
          An interactive learning project. Code &amp; design licensed under MIT.
        </span>
      </div>
    </footer>
  );
};
