import { Suspense, useCallback, useState } from "react";
import { Outlet } from "react-router-dom";
import { useHotkey } from "../../core/hooks";
import { Drawer, PageSkeleton } from "../../ui";
import { CommandPalette } from "./CommandPalette";
import { SidebarContent } from "./Sidebar";
import { Topbar } from "./Topbar";

const isPaletteHotkey = (event) => (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";

export function DashboardLayout() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);

  const togglePalette = useCallback(() => setPaletteOpen((open) => !open), []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);
  const closeNav = useCallback(() => setNavOpen(false), []);
  useHotkey(isPaletteHotkey, togglePalette);

  return (
    <div className="shell">
      <aside className="sidebar">
        <SidebarContent />
      </aside>
      <Drawer open={navOpen} onClose={closeNav} side="left" title="Navegação">
        <SidebarContent onNavigate={closeNav} />
      </Drawer>

      <div className="shell-main">
        <Topbar onOpenPalette={() => setPaletteOpen(true)} onOpenNav={() => setNavOpen(true)} />
        <main className="shell-content">
          <div className="shell-content-inner">
            <Suspense fallback={<PageSkeleton />}>
              <Outlet />
            </Suspense>
          </div>
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={closePalette} />
    </div>
  );
}
