import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import Button from "../components/Button";


const Settings = () => {
  const { dark, toggleTheme, name, setName } = useOutletContext();
  const [workspaceName, setWorkspaceName] = useState(name);
  const [saved, setSaved] = useState(false);
  const save = () => {
    localStorage.setItem("pr-name", workspaceName.trim());
    setName(workspaceName.trim());
    setSaved(true);
  };

  return (
    <div className="settings-page">
      <div className="pagehead">
        <div>
          <div className="eyebrow">Workspace / Settings</div>
          <h1>Settings</h1>
          <p className="muted">Manage your workspace preferences.</p>
        </div>
      </div>

      <div className="grid two">
        <section className="panel">
          <h2>Workspace</h2>
          <label htmlFor="workspaceName">Workspace name</label>
          <input className="field" id="workspaceName" value={workspaceName} onChange={e => { setWorkspaceName(e.target.value); setSaved(false); }} />
          <Button variant="primary" onClick={save} disabled={!workspaceName.trim()}>
            {saved ? "Saved" : "Save preferences"}
          </Button>
        </section>

        <section className="panel">
          <h2>Appearance</h2>
          <p className="muted">Choose a comfortable theme for your workspace.</p>
          <Button variant="secondary" data-action="theme" icon="moon" onClick={toggleTheme}>
            {dark ? "Use light mode" : "Use dark mode"}
          </Button>
        </section>

        <section className="panel">
          <h2>Integrations</h2>
          <p>GitHub repository connection</p>
          <p className="muted">Import public GitHub repositories from Projects.</p>
        </section>


      </div>
    </div>
  );
};

export default Settings;