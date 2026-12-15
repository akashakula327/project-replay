import { NavLink } from "react-router-dom";

const paths = {
  dashboard: `<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>`,
  folder: `<path d="M3 7V5h7l2 2h9v13H3z"/>`,
  clock: `<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>`,
  tasks: `<rect x="4" y="4" width="16" height="16" rx="2"/><path d="m8 12 3 3 5-6"/>`,
  replay: `<path d="M3 11a9 9 0 1 1 3 7M3 4v7h7M12 7v5l3 2"/>`,
  activity: `<path d="M2 12h5l3-8 4 16 3-8h5"/>`,
  chart: `<path d="M4 4v16h16M8 16v-5m5 5V7m5 9V4"/>`,
  settings: `<circle cx="12" cy="12" r="3"/><path d="m10 3 4 0 1 3 3 1 3 3v4l-3 1-1 3-3 3h-4l-1-3-3-1-3-3v-4l3-1 1-3z"/>`
};

const icon = (name) => (
  <span className="ico">
    <svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: paths[name] || paths.folder }} />
  </span>
);

const navs = [
  ['dashboard', 'Overview', 'dashboard'],
  ['projects', 'Projects', 'folder'],
  ['tasks', 'Tasks', 'tasks'],
  ['sessions', 'Sessions', 'clock'],
  ['replay', 'Replay', 'replay'],
  ['activity', 'Activity', 'activity'],
  ['reports', 'Reports', 'chart'],
  ['settings', 'Settings', 'settings']
];

const Sidebar = ({ name }) => {
  return (
    <aside className="sidebar">
      <div className="brand">
        {icon('replay')}
        ProjectReplay
      </div>

      <div className="workspace">
        <span className="avatar">PW</span>
        <div>
          <strong>{name}</strong>
          <div className="small">Developer workspace</div>
        </div>
      </div>

      <div className="nav-label">WORKSPACE</div>
      {navs.slice(0, 2).map(([path, label, iconName]) => (
        <NavLink key={path} to={`/${path}`} className="nav" title={label} aria-label={label}>
          {icon(iconName)}
          <span className="navtext">{label}</span>
        </NavLink>
      ))}

      <div className="nav-label">MY WORK</div>
      {navs.slice(2, 5).map(([path, label, iconName]) => (
        <NavLink key={path} to={`/${path}`} className="nav" title={label} aria-label={label}>
          {icon(iconName)}
          <span className="navtext">{label}</span>
        </NavLink>
      ))}

      <div className="nav-label">INSIGHTS</div>
      {navs.slice(5, 7).map(([path, label, iconName]) => (
        <NavLink key={path} to={`/${path}`} className="nav" title={label} aria-label={label}>
          {icon(iconName)}
          <span className="navtext">{label}</span>
        </NavLink>
      ))}

      <div className="side-bottom">
        <NavLink to="/settings" className="nav" title="Settings" aria-label="Settings">
          {icon('settings')}
          <span className="navtext">Settings</span>
        </NavLink>

        <div className="rowitem">
          <span className="avatar">A</span>
          <div>
            <strong>Developer</strong>
            <div className="small">Personal account</div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;