import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import Tasks from "./pages/Tasks";
import Sessions from "./pages/Sessions";
import Replay from "./pages/Replay";
import Activity from "./pages/Activity";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import DashboardLayout from "./layouts/DashboardLayout";
import ProjectDetails from "./pages/ProjectDetails";
import ResumeWork from "./pages/ResumeWork";

import "./App.css";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<Navigate replace to="/dashboard" />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:id" element={<ProjectDetails />} />
          <Route path="/projects/:id/resume" element={<ResumeWork />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/sessions" element={<Sessions />} />
          <Route path="/replay" element={<Replay />} />
          <Route path="/activity" element={<Activity />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;