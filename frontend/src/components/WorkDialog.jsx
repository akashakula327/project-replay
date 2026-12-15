import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import Button from "./Button";

export default function WorkDialog({ kind, projects, session, onSaved, children }) {
  const dialog = useRef(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const importing = kind === "project";
  const ending = kind === "end";
  const ready = importing || ending || projects?.length;

  async function save(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setBusy(true);
    setError("");
    try {
      const response = ending
        ? await api.patch("/sessions/" + session._id + "/end", data)
        : await api.post(importing ? "/projects" : kind === "task" ? "/tasks" : "/sessions/start", data);
      dialog.current.close();
      form.reset();
      onSaved(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button variant="primary" icon={ending || kind === "session" ? "clock" : "plus"}
        onClick={() => { setError(""); dialog.current.showModal(); }}>{children}</Button>
      <dialog ref={dialog} onCancel={e => { if (busy) e.preventDefault(); }}>
        <form onSubmit={save}>
          <h2>{children}</h2>
          {importing ? (
            <label>Public GitHub repository URL<input className="field" name="githubUrl" type="url" required placeholder="https://github.com/owner/repo" /></label>
          ) : ending ? (
            <label>Session notes<textarea className="field" name="notes" rows={5} maxLength={10000} /></label>
          ) : ready ? (
            <>
              <label>Project<select className="field" name="projectId" required>
                {projects.map(p => <option key={p._id} value={p._id}>{p.owner}/{p.name}</option>)}
              </select></label>
              <label>Title<input className="field" name="title" required maxLength={300} pattern=".*\S.*" /></label>
              {kind === "task" && <label>Priority<select className="field" name="priority" defaultValue="medium">
                <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
              </select></label>}
            </>
          ) : <p><Link to="/projects">Import a repository first</Link></p>}
          {error && <p role="alert">{error}</p>}
          <div className="actions">
            <Button disabled={busy} onClick={() => dialog.current.close()}>Cancel</Button>
            {!!ready && <Button type="submit" variant="primary" disabled={busy}>{busy ? "Saving..." : "Save"}</Button>}
          </div>
        </form>
      </dialog>
    </>
  );
}
