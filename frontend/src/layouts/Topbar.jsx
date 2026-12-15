import { useLocation } from "react-router-dom";


const paths = {
  search: `<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>`,
  moon: `<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z"/>`
};

const icon = (name) => (
  <span className="ico">
    <svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: paths[name] || paths.search }} />
  </span>
);

const navLabels = {
  '/dashboard': 'Overview',
  '/projects': 'Projects',
  '/tasks': 'Tasks',
  '/sessions': 'Sessions',
  '/replay': 'Replay',
  '/activity': 'Activity',
  '/reports': 'Reports',
  '/settings': 'Settings'
};

const Topbar = ({ toggleTheme }) => {
  const location = useLocation();
  const path = location.pathname.split('/')[1] || 'dashboard';
  const currentPage = navLabels[`/${path}`] || 'Dashboard';

  return (
    <header className="topbar">
      <div className="crumb">
        Workspace / <strong>{currentPage}</strong>
      </div>
      <div className="top-actions">
        <button className="btn" onClick={toggleTheme} aria-label="Toggle theme">
          {icon('moon')}
        </button>
        <span className="avatar">A</span>
      </div>
    </header>
  );
};

export default Topbar;