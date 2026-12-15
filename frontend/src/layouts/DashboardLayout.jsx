import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../layouts/Topbar";

const DashboardLayout = () => {
  const [dark, setDark] = useState(() => localStorage.getItem("pr-theme") === "dark");
  const [name, setName] = useState(() => localStorage.getItem("pr-name") || "Personal workspace");
  const toggleTheme = () => setDark(value => !value);

  useEffect(() => {
    document.body.classList.toggle("dark", dark);
    localStorage.setItem("pr-theme", dark ? "dark" : "light");
  }, [dark]);

  return (
    <div className="shell">
      <Sidebar name={name} />
      <div>
        <Topbar toggleTheme={toggleTheme} />

        <main className="main">
          <Outlet context={{ dark, toggleTheme, name, setName }} />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;