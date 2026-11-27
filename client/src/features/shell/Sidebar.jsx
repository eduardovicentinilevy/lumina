import { Link, NavLink } from "react-router-dom";
import { featurePath, groupFeatures } from "../../config/features";
import { Icon, Logo } from "../../ui";
import { useEnabledFeatures, usePlatform } from "../platform/platform-context";

export function SidebarContent({ onNavigate }) {
  const features = useEnabledFeatures();
  const { meta } = usePlatform();

  return (
    <div className="sidebar-inner">
      <Link to="/" className="sidebar-brand" onClick={onNavigate}>
        <Logo />
      </Link>

      <nav className="sidebar-nav" aria-label="Módulos">
        {groupFeatures(features).map((group) => (
          <div key={group.name} className="nav-group">
            <p className="nav-group-label">{group.name}</p>
            {group.items.map((feature) => (
              <NavLink
                key={feature.id}
                to={featurePath(feature)}
                end={!feature.path}
                onClick={onNavigate}
                className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
              >
                <Icon name={feature.icon} size={17} />
                <span>{feature.label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="api-status">
          <span className={`status-dot${meta ? "" : " offline"}`} />
          <span className="mono">API {meta ? `v${meta.version}` : "offline"}</span>
          {meta && <span className="subtle">· {meta.modules.length} módulos</span>}
        </div>
        <p>FAPI 2.0 · DPoP · LGPD</p>
      </div>
    </div>
  );
}
