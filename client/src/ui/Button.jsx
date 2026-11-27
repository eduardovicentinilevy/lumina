import { Link } from "react-router-dom";
import { Icon } from "./Icon";

export function Button({ variant = "primary", size = "md", icon, iconRight, to, href, block, className = "", children, ...rest }) {
  const classes = ["btn", `btn-${variant}`, `btn-${size}`, block && "btn-block", !children && "btn-icon", className]
    .filter(Boolean)
    .join(" ");
  const iconSize = size === "sm" ? 15 : 17;
  const content = (
    <>
      {icon && <Icon name={icon} size={iconSize} />}
      {children && <span>{children}</span>}
      {iconRight && <Icon name={iconRight} size={iconSize} />}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {content}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {content}
      </a>
    );
  }
  return (
    <button type="button" className={classes} {...rest}>
      {content}
    </button>
  );
}
