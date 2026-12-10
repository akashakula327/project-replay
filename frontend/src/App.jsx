import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import DashboardLayout from "./layouts/DashboardLayout";
import ProjectDetails from "./pages/ProjectDetails";
import ResumeWork from "./pages/ResumeWork";

import "./App.css";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<Dashboard />} />

          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          <Route
            path="/projects"
            element={<Projects />}
          />

          <Route
          path="/projects/:id"
          element={<ProjectDetails/>}
          />

          <Route
          path="/projects/:id/resume"
          element={<ResumeWork/>}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;