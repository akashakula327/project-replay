import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Folder,
  History
} from "lucide-react";

const Sidebar = () => {
  return (
    <aside className="sidebar">
      <div className="brand">
        <History size={25} />
        <h2>ProjectReplay</h2>
      </div>

      <nav className="navigation">
        <NavLink to="/dashboard">
          <LayoutDashboard size={18} />
          Dashboard
        </NavLink>

        <NavLink to="/projects">
          <Folder size={18} />
          My Projects
        </NavLink>
      </nav>
    </aside>
  );
};

export default Sidebar;