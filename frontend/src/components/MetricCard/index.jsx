import "./index.css";

const paths = {
  folder: `<path d="M3 7V5h7l2 2h9v13H3z"/>`,
  tasks: `<rect x="4" y="4" width="16" height="16" rx="2"/><path d="m8 12 3 3 5-6"/>`,
  clock: `<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>`,
  activity: `<path d="M2 12h5l3-8 4 16 3-8h5"/>`,
  check: `<path d="m5 12 4 4L19 6"/>`,
  chart: `<path d="M4 4v16h16M8 16v-5m5 5V7m5 9V4"/>`
};

const icon = (name) => (
  <svg className="ico" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: paths[name] || paths.folder }} />
);

const MetricCard = ({ title, count, icon: iconName = "folder", detail = "" }) => {
  return (
    <div className="panel">
      <div className="metric-icon">{icon(iconName)}</div>
      <div className="muted">{title}</div>
      <div className="metric">{count}</div>
      <div className="small">{detail}</div>
    </div>
  );
};

export default MetricCard;