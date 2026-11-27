import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Button } from "./Button";

export function Drawer({ open, onClose, title, side = "right", children }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="drawer-root">
      <div className="drawer-backdrop" onClick={onClose} />
      <aside className={`drawer drawer-${side}`} role="dialog" aria-modal="true" aria-label={title}>
        {title && (
          <header className="drawer-header">
            <h2>{title}</h2>
            <Button variant="ghost" size="sm" icon="x" aria-label="Fechar" onClick={onClose} />
          </header>
        )}
        <div className="drawer-body">{children}</div>
      </aside>
    </div>,
    document.body
  );
}
