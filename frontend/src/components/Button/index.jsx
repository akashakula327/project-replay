import "./index.css";

const Button = ({
  children,
  variant = "secondary",
  icon = null,
  to = null,
  onClick,
  disabled = false,
  className = "",
  type = "button",
  ...props
}) => {
  const paths = {
    plus: `<path d="M12 5v14M5 12h14"/>`,
    replay: `<path d="M3 11a9 9 0 1 1 3 7M3 4v7h7M12 7v5l3 2"/>`,
    folder: `<path d="M3 7V5h7l2 2h9v13H3z"/>`,
    tasks: `<rect x="4" y="4" width="16" height="16" rx="2"/><path d="m8 12 3 3 5-6"/>`,
    clock: `<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>`,
    activity: `<path d="M2 12h5l3-8 4 16 3-8h5"/>`,
    arrow: `<path d="M5 12h14m-6-6 6 6-6 6"/>`,
    check: `<path d="m5 12 4 4L19 6"/>`,
    search: `<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>`,
    moon: `<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z"/>`,
    export: `<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>`,
    branch: `<circle cx="6" cy="5" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="6" cy="19" r="2"/><path d="M6 7v10M18 8c0 6-12 2-12 7"/>`,
    commit: `<circle cx="12" cy="12" r="4"/><path d="M2 12h6m8 0h6"/>`,
    issue: `<circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 3h.01"/>`,
    pull_request: `<path d="M6 7v10M18 17V9l-5-5m0 0v5m0-5h5"/><circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/>`
  };

  const iconHtml = icon ? (
    <svg className="ico" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: paths[icon] || paths.folder }} />
  ) : null;

  const buttonClass = `btn ${variant === "primary" ? "primary" : ""} ${className}`.trim();

  if (to) {
    return (
      <a href={to} className={buttonClass} {...props}>
        {iconHtml}
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={buttonClass} onClick={onClick} disabled={disabled} {...props}>
      {iconHtml}
      {children}
    </button>
  );
};

export default Button;